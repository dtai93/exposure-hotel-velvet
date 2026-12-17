import { saveProgress } from '../core/save-progress.js';

/** Housekeeping uniform on an R tile or a uniform pickup. E swaps Ruby's outfit. */
export function createDisguise(world, ruby, save) {
  const uniforms = [];
  for (const row of world.tiles) {
    for (const cell of row) {
      if (cell.char === 'R') uniforms.push({ col: cell.col, row: cell.row, taken: false });
    }
  }
  for (const pickup of world.pickups ?? []) {
    if (pickup.kind !== 'uniform') continue;
    const same = uniforms.some((item) => item.col === pickup.col && item.row === pickup.row);
    if (!same) uniforms.push({ col: pickup.col, row: pickup.row, taken: false, ref: pickup });
  }
  const carried = !!(save?.disguise && (world.id === 5 || world.id === 6));
  if (carried) {
    ruby.disguised = true;
    ruby.look = 'ruby-uniform';
    for (const item of uniforms) item.taken = true;
  }
  return { uniforms, hint: '' };
}

export function updateDisguise(session, input, save) {
  const { ruby, disguise, interact } = session;
  ruby.look = ruby.disguised ? 'ruby-uniform' : 'ruby';
  disguise.hint = '';
  if (ruby.hidden) return;
  let near = null;
  for (const item of disguise.uniforms) {
    if (item.taken) continue;
    const dist = Math.hypot(ruby.x - item.col - 0.5, ruby.y - item.row - 0.5);
    if (dist < 0.85) near = item;
  }
  if (near) disguise.hint = 'E  uniform';
  if (!near || interact.used || !input.pressed('KeyE')) return;
  near.taken = true;
  if (near.ref) near.ref.taken = true;
  ruby.disguised = true;
  ruby.look = 'ruby-uniform';
  if (save) {
    save.disguise = true;
    saveProgress(save);
  }
  interact.used = true;
  disguise.hint = '';
}

/** Folded burgundy uniform, white apron, towel stack. Bobbing so it reads as a pickup. */
export function drawUniforms(ctx, disguise, top, time) {
  for (const item of disguise.uniforms) {
    if (item.taken) continue;
    const x = item.col * 32;
    const y = top + item.row * 32 + Math.sin(time * 2.4 + item.col) * 1.2;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(x + 16, y + 24, 10, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6e1430';
    ctx.fillRect(x + 7, y + 6, 18, 14);
    ctx.strokeStyle = '#140c10';
    ctx.lineWidth = 1.3;
    ctx.strokeRect(x + 7, y + 6, 18, 14);
    ctx.fillStyle = '#f7f4ee';
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 6);
    ctx.lineTo(x + 16, y + 12);
    ctx.lineTo(x + 20, y + 6);
    ctx.fill();
    ctx.fillStyle = '#f4f1ea';
    ctx.fillRect(x + 20, y + 8, 6, 2);
    ctx.fillStyle = '#e7f3f4';
    ctx.fillRect(x + 20.4, y + 10, 6, 2);
    ctx.fillStyle = '#f7f4ee';
    ctx.fillRect(x + 20, y + 12, 6, 2);
    ctx.strokeRect(x + 20, y + 8, 6, 6);
  }
}
