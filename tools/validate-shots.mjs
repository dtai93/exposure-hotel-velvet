// Validate screenshots/ against the make.fun screenshot gate.
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'screenshots');
const files = readdirSync(dir).sort();
let failures = 0;
const fail = (msg) => { failures += 1; console.log(`FAIL ${msg}`); };

if (files.length < 3 || files.length > 4) fail(`count ${files.length} not in 3..4`);
if (files[0] !== '1-cover.jpg') fail(`first by name is ${files[0]}, want 1-cover.jpg`);

function jpegSize(buf) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i < buf.length - 9) {
    if (buf[i] !== 0xff) { i += 1; continue; }
    const marker = buf[i + 1];
    if (marker === 0xc0 || marker === 0xc2) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    const len = buf.readUInt16BE(i + 2);
    i += 2 + len;
  }
  return null;
}

for (const name of files) {
  const path = join(dir, name);
  const stat = lstatSync(path);
  const buf = readFileSync(path);
  const size = jpegSize(buf);
  const sha = createHash('sha256').update(buf).digest('hex').slice(0, 12);
  const problems = [];
  if (!/^[A-Za-z0-9._-]{1,128}$/.test(name) || name.startsWith('.') || name.startsWith('-')) problems.push('name');
  if (stat.isSymbolicLink() || !stat.isFile()) problems.push('not-regular-file');
  if (buf.length > 262144) problems.push(`bytes ${buf.length} > 262144`);
  if (!size) problems.push('not-jpeg');
  else {
    if (Math.max(size.width, size.height) > 1280) problems.push(`long side ${Math.max(size.width, size.height)}`);
    if (Math.min(size.width, size.height) < 480) problems.push(`short side ${Math.min(size.width, size.height)}`);
  }
  if (buf[buf.length - 2] !== 0xff || buf[buf.length - 1] !== 0xd9) problems.push('no-eoi');
  console.log(`${problems.length ? 'FAIL' : 'PASS'} ${name} ${buf.length} bytes ${size ? `${size.width}x${size.height}` : '?'} sha256:${sha}${problems.length ? ` (${problems.join(', ')})` : ''}`);
  if (problems.length) failures += 1;
}
console.log(failures ? `${failures} FAILURE(S)` : 'ALL SHOTS PASS');
process.exit(failures ? 1 : 0);
