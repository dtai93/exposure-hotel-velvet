// Headless Chrome capture for EXPOSURE. No npm. Node's global WebSocket speaks CDP.
//   node tools/capture-shots.mjs --smoke
//   node tools/capture-shots.mjs --review <dir>
//   node tools/capture-shots.mjs --shots
import { spawn, spawnSync } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = resolve(fileURLToPath(new URL('..', import.meta.url)));
const gameRoot = join(repo, 'game');
const chromePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const tmpRoot = 'E:/makefun/tmp/tmpdir';
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function serveGame() {
  const server = createServer((request, response) => {
    const url = new URL(request.url ?? '/', 'http://127.0.0.1');
    let pathname;
    try { pathname = decodeURIComponent(url.pathname); } catch {
      response.writeHead(400).end('bad request');
      return;
    }
    if (pathname === '/favicon.ico') {
      response.writeHead(204).end();
      return;
    }
    if (pathname.endsWith('/')) pathname += 'index.html';
    const file = resolve(join(gameRoot, normalize(pathname)));
    if (file !== gameRoot && !file.startsWith(gameRoot + sep)) {
      response.writeHead(403).end('forbidden');
      return;
    }
    let size;
    try {
      const stats = statSync(file);
      if (!stats.isFile()) throw new Error('not a file');
      size = stats.size;
    } catch {
      response.writeHead(404).end('not found');
      return;
    }
    response.writeHead(200, {
      'content-type': MIME[extname(file).toLowerCase()] ?? 'application/octet-stream',
      'content-length': size,
      'cache-control': 'no-store',
    });
    createReadStream(file).pipe(response);
  });
  return new Promise((ok) => {
    server.listen(0, '127.0.0.1', () => ok({ server, port: server.address().port }));
  });
}

function launchChrome(userDataDir) {
  const proc = spawn(chromePath, [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--disable-background-networking',
    '--disable-sync',
    '--hide-scrollbars',
    '--remote-debugging-port=0',
    '--remote-debugging-address=127.0.0.1',
    '--remote-allow-origins=*',
    `--user-data-dir=${userDataDir}`,
    '--window-size=1280,720',
    '--force-device-scale-factor=1',
    'about:blank',
  ], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  proc.stdout.on('data', (chunk) => { log += chunk; });
  proc.stderr.on('data', (chunk) => { log += chunk; });
  const portFile = join(userDataDir, 'DevToolsActivePort');
  const ready = (async () => {
    for (let i = 0; i < 100; i += 1) {
      if (existsSync(portFile)) {
        const [port, path] = readFileSync(portFile, 'utf8').trim().split(/\r?\n/);
        return { proc, browserUrl: `ws://127.0.0.1:${port}${path}`, log: () => log };
      }
      if (proc.exitCode != null) throw new Error(`Chrome exited early\n${log}`);
      await sleep(100);
    }
    throw new Error(`Chrome debug port never opened\n${log}`);
  })();
  return ready;
}

function connect(url) {
  return new Promise((ok, reject) => {
    const ws = new WebSocket(url);
    const timer = setTimeout(() => reject(new Error(`WebSocket timeout ${url}`)), 10000);
    ws.addEventListener('open', () => { clearTimeout(timer); ok(ws); });
    ws.addEventListener('error', () => { clearTimeout(timer); reject(new Error(`WebSocket failed ${url}`)); });
  });
}

function createCdp(ws) {
  let next = 1;
  const pending = new Map();
  const listeners = [];
  ws.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result ?? {});
    } else if (message.method) {
      for (const listener of listeners) listener(message);
    }
  });
  return {
    on(listener) { listeners.push(listener); },
    send(method, params = {}, sessionId) {
      const id = next;
      next += 1;
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        const payload = { id, method, params };
        if (sessionId) payload.sessionId = sessionId;
        ws.send(JSON.stringify(payload));
      });
    },
  };
}

function killChrome(proc) {
  if (!proc || proc.exitCode != null) return;
  try {
    spawn('taskkill', ['/pid', String(proc.pid), '/T', '/F'], { stdio: 'ignore' });
  } catch {
    proc.kill();
  }
}

async function openSession(port) {
  const userDataDir = join(tmpRoot, `chrome-velvet-${process.pid}`);
  rmSync(userDataDir, { recursive: true, force: true });
  mkdirSync(userDataDir, { recursive: true });
  const chrome = await launchChrome(userDataDir);
  try {
  const ws = await connect(chrome.browserUrl);
  const cdp = createCdp(ws);
  const errors = [];
  let generation = 0;
  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
  cdp.on((message) => {
    if (message.sessionId !== sessionId) return;
    const text = problemText(message);
    if (text) errors.push({ generation, text });
  });
  await cdp.send('Page.enable', {}, sessionId);
  await cdp.send('Page.setLifecycleEventsEnabled', { enabled: true }, sessionId);
  await cdp.send('Runtime.enable', {}, sessionId);
  await cdp.send('Log.enable', {}, sessionId);
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 1280,
    height: 720,
    deviceScaleFactor: 1,
    mobile: false,
  }, sessionId);

  async function goto(path, readyMs = 8000) {
    generation += 1;
    let loaderId = '';
    let settled = false;
    const loaded = new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`load timeout ${path}`)), 15000);
      cdp.on((message) => {
        if (settled || message.method !== 'Page.lifecycleEvent' || message.sessionId !== sessionId) return;
        if (message.params.name !== 'load' || message.params.loaderId !== loaderId || !loaderId) return;
        settled = true;
        clearTimeout(timer);
        resolve();
      });
    });
    const nav = await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}${path}` }, sessionId);
    loaderId = nav.loaderId || '';
    if (!loaderId) throw new Error(`navigate failed ${path}`);
    await loaded;
    const started = Date.now();
    while (Date.now() - started < readyMs) {
      const result = await cdp.send('Runtime.evaluate', {
        expression: 'Boolean(window.__EXPOSURE__ && window.__EXPOSURE__.ready)',
        returnByValue: true,
      }, sessionId);
      if (result.result?.value === true) return;
      await sleep(100);
    }
    const why = pageErrors().join('\n');
    throw new Error(`page not ready: ${path}${why ? `\n${why}` : ''}`);
  }

  async function evaluate(expression) {
    const result = await cdp.send('Runtime.evaluate', { expression, returnByValue: true }, sessionId);
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text || 'evaluate failed');
    return result.result?.value;
  }

  function pageErrors() {
    return errors.filter((item) => item.generation === generation).map((item) => item.text);
  }

  async function png(scale = 1) {
    const shot = await cdp.send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: false,
      clip: { x: 0, y: 0, width: 1280, height: 720, scale },
    }, sessionId);
    const bytes = Buffer.from(shot.data, 'base64');
    const width = bytes.readUInt32BE(16);
    const height = bytes.readUInt32BE(20);
    const expectW = Math.round(1280 * scale);
    const expectH = Math.round(720 * scale);
    if (width !== expectW || height !== expectH) throw new Error(`screenshot is ${width}x${height}`);
    return bytes;
  }

  async function jpegUnder(maxBytes) {
    let quality = 88;
    let bytes = Buffer.alloc(0);
    while (quality >= 28) {
      const shot = await cdp.send('Page.captureScreenshot', {
        format: 'jpeg',
        quality,
        captureBeyondViewport: false,
        clip: { x: 0, y: 0, width: 1280, height: 720, scale: 1 },
      }, sessionId);
      bytes = Buffer.from(shot.data, 'base64');
      if (bytes.length <= maxBytes) return bytes;
      quality -= 6;
    }
    throw new Error(`jpeg stayed ${bytes.length} bytes`);
  }

  return {
    goto,
    evaluate,
    pageErrors,
    png,
    jpegUnder,
    async close() {
      try { ws.close(); } catch { /* already closed */ }
      killChrome(chrome.proc);
      await sleep(500);
      try { rmSync(userDataDir, { recursive: true, force: true }); } catch { /* profile still locked */ }
    },
  };
  } catch (err) {
    killChrome(chrome.proc);
    try { rmSync(userDataDir, { recursive: true, force: true }); } catch { /* profile still locked */ }
    throw err;
  }
}

function problemText(message) {
  if (message.method === 'Runtime.exceptionThrown') {
    const details = message.params.exceptionDetails;
    return details.exception?.description || details.text || 'exception';
  }
  if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
    return message.params.args.map((arg) => arg.value ?? arg.description ?? '').join(' ');
  }
  if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') {
    const text = message.params.entry.text || '';
    if (text.includes('favicon')) return '';
    return text;
  }
  return '';
}

function failPage(path, list) {
  console.error(`\n${path}`);
  for (const line of list) console.error(`  ${line}`);
}

async function main() {
  const mode = process.argv[2];
  const { server, port } = await serveGame();
  const session = await openSession(port);
  let failed = false;
  try {
    if (mode === '--smoke') {
      const photo = spawnSync(process.execPath, [join(repo, 'tools', 'photo-spot-test.mjs')], { encoding: 'utf8' });
      if (photo.stdout) process.stdout.write(photo.stdout);
      if (photo.stderr) process.stderr.write(photo.stderr);
      if (photo.status !== 0) {
        failed = true;
        console.error('photo spot test failed');
      }
      const wall = spawnSync(process.execPath, [join(repo, 'tools', 'wall-sight-test.mjs')], { encoding: 'utf8' });
      if (wall.stdout) process.stdout.write(wall.stdout);
      if (wall.stderr) process.stderr.write(wall.stderr);
      if (wall.status !== 0) {
        failed = true;
        console.error('wall sight test failed');
      }
      for (let level = 1; level <= 6; level += 1) {
        const path = `/?level=${level}&smoke=1`;
        await session.goto(path);
        await sleep(8000);
        const list = session.pageErrors();
        if (list.length) {
          failPage(path, list);
          failed = true;
        } else console.log(`smoke level ${level} ok`);
      }
    } else if (mode === '--review') {
      const dir = process.argv[3];
      if (!dir) throw new Error('--review needs a directory');
      mkdirSync(dir, { recursive: true });
      for (let level = 1; level <= 6; level += 1) {
        const path = `/?level=${level}&review=1`;
        await session.goto(path);
        await sleep(250);
        const list = session.pageErrors();
        if (list.length) {
          failPage(path, list);
          failed = true;
          continue;
        }
        const file = join(dir, `level-0${level}.png`);
        writeFileSync(file, await session.png());
        console.log('wrote', file);
        const overview = `/?level=${level}&review=1&view=overview`;
        await session.goto(overview);
        await sleep(250);
        const overviewErrors = session.pageErrors();
        if (overviewErrors.length) {
          failPage(overview, overviewErrors);
          failed = true;
          continue;
        }
        const overviewFile = join(dir, `level-0${level}-overview.png`);
        writeFileSync(overviewFile, await session.png());
        console.log('wrote', overviewFile);
      }
      const aimPath = '/?level=4&review=1&pose=aim';
      await session.goto(aimPath);
      await sleep(250);
      const aimErrors = session.pageErrors();
      if (aimErrors.length) {
        failPage(aimPath, aimErrors);
        failed = true;
      } else {
        const file = join(dir, 'cones.png');
        writeFileSync(file, await session.png());
        console.log('wrote', file);
      }
      const walkPath = '/?level=1&review=1&pose=walk';
      await session.goto(walkPath);
      await sleep(200);
      const walkErrors = session.pageErrors();
      if (walkErrors.length) {
        failPage(walkPath, walkErrors);
        failed = true;
      } else {
        const file = join(dir, 'ruby-walk.png');
        writeFileSync(file, await session.png());
        console.log('wrote', file);
      }
      const extras = [
        ['/?level=2&review=1&pose=photo', 'ruby-aim.png'],
        ['/?level=2&review=1&pose=bar', 'bar-group.png'],
        ['/?level=3&review=1&pose=disguise', 'ruby-disguise.png'],
        ['/?level=4&review=1&pose=shot', 'camera-preview.png'],
      ];
      for (const [path, name] of extras) {
        await session.goto(path);
        await sleep(200);
        const list = session.pageErrors();
        if (list.length) {
          failPage(path, list);
          failed = true;
          continue;
        }
        const file = join(dir, name);
        writeFileSync(file, await session.png());
        console.log('wrote', file);
      }
      const screens = JSON.parse(await session.evaluate('JSON.stringify((window.__EXPOSURE__ && window.__EXPOSURE__.screens) || [])'));
      for (const name of screens) {
        const path = `/?screen=${encodeURIComponent(name)}&review=1`;
        await session.goto(path);
        await sleep(200);
        const list = session.pageErrors();
        if (list.length) {
          failPage(path, list);
          failed = true;
          continue;
        }
        const file = join(dir, `screen-${name}.png`);
        writeFileSync(file, await session.png());
        console.log('wrote', file);
      }
    } else if (mode === '--shots') {
      const shots = JSON.parse(readFileSync(join(repo, 'shots.json'), 'utf8'));
      const dir = join(repo, 'screenshots');
      mkdirSync(dir, { recursive: true });
      const pngDir = join(repo, 'shots');
      mkdirSync(pngDir, { recursive: true });
      for (let i = 0; i < shots.length; i += 1) {
        const shot = shots[i];
        await session.goto(`/${shot.query}`);
        await sleep(300);
        const list = session.pageErrors();
        if (list.length) {
          failPage(shot.query, list);
          failed = true;
          continue;
        }
        const file = join(dir, shot.name);
        writeFileSync(file, await session.jpegUnder(262144));
        const pngFile = join(pngDir, `v4-shot-${i + 1}.png`);
        writeFileSync(pngFile, await session.png());
        console.log('wrote', file, statSync(file).size);
        console.log('wrote', pngFile);
      }
    } else if (mode === '--scene') {
      const dir = process.argv[3];
      if (!dir) throw new Error('--scene needs a directory');
      mkdirSync(dir, { recursive: true });
      const jobs = [
        ['/?level=2&review=1&scene=lobby', 'level-02.png', 1],
        ['/?level=4&review=1&scene=cover', 'level-04.png', 1],
        ['/?level=4&review=1&scene=cover', 'level-04-small.png', 0.6],
        ['/?level=2&review=1&scene=tactical', 'level-02-tactical.png', 1],
        ['/?level=2&review=1&scene=sneak', 'level-02-sneak.png', 1],
      ];
      for (const [path, name, scale] of jobs) {
        await session.goto(path, path.includes('scene=cover') ? 20000 : 8000);
        await sleep(300);
        const list = session.pageErrors();
        if (list.length) {
          failPage(path, list);
          failed = true;
          continue;
        }
        const file = join(dir, name);
        writeFileSync(file, await session.png(scale));
        console.log('wrote', file);
      }
      const auditPath = '/?level=4&audit=1';
      await session.goto(auditPath, 12000);
      await sleep(200);
      const auditErrors = session.pageErrors();
      if (auditErrors.length) {
        failPage(auditPath, auditErrors);
        failed = true;
      }
      const auditText = await session.evaluate('window.__EXPOSURE__ && window.__EXPOSURE__.auditText || ""');
      console.log(auditText || 'audit produced no text');
    } else {
      throw new Error('use --smoke, --review <dir>, --shots, or --scene <dir>');
    }
  } finally {
    await session.close();
    server.close();
  }
  if (failed) process.exit(1);
}

main().catch((err) => {
  console.error(err.stack || err.message);
  process.exit(1);
});
