/** Tactical ghost route + header. Only proven floors draw a route. */

import { CONFIG } from '../config.js';
import { proofFor } from '../levels/ghost-proof.js';
import { COLORS, HUD_CHROME, UI_FONT, drawChip, drawTextOutlined } from './ui-theme.js';

const TILE = CONFIG.tileSize;
const TOP = CONFIG.hudTop;

function missionProof(session, world) {
  const id = session?.levelId || world?.id;
  const spec = session?.missionSpec || world?.missionSpec;
  if (spec) return proofFor(id, spec);
  return proofFor(id, session?.shiftId || world?.shiftId || 'evening');
}

/** White dashed proven route with travelling dot and photo marks. World space. */
export function drawGhostRouteOverlay(ctx, session, world, time = 0) {
  const proof = missionProof(session, world);
  if (!proof?.path?.length) return false;
  const zoom = session?.camera?.zoom || 1;
  ctx.save();
  for (const pass of [0, 1]) {
    ctx.strokeStyle = pass ? 'rgba(255,255,255,0.92)' : 'rgba(0,0,0,0.65)';
    ctx.lineWidth = (pass ? 3 : 5) / zoom;
    ctx.setLineDash([10 / zoom, 7 / zoom]);
    ctx.beginPath();
    proof.path.forEach(([x, y], index) => {
      const px = x * TILE;
      const py = TOP + y * TILE;
      if (index === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  }
  ctx.setLineDash([]);
  const total = proof.path.length;
  const head = Math.floor(((time % 6) / 6) * total);
  for (let i = 0; i < total; i += 6) {
    const [x, y] = proof.path[i];
    ctx.fillStyle = i <= head ? '#FFFFFF' : 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(x * TILE, TOP + y * TILE, 3.2 / zoom, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const photo of proof.photos || []) {
    ctx.strokeStyle = COLORS.cameraEdge;
    ctx.lineWidth = 1.6 / zoom;
    ctx.strokeRect(photo.x * TILE - 8 / zoom, TOP + photo.y * TILE - 6 / zoom, 16 / zoom, 12 / zoom);
  }
  ctx.restore();
  return true;
}

/** Open marble above-left of a fountain, or null when the floor has none. */
export function ghostChipWorld(source) {
  const maskers = source?.maskers || source?.hearing?.maskers || [];
  const fountain = maskers.find((masker) => masker.id === 'fountain' || masker.kind === 'fountain');
  if (!fountain) return null;
  const col = fountain.col ?? (fountain.x - 0.5);
  const row = fountain.row ?? (fountain.y - 0.5);
  return { x: col + 0.5 - 5.6, y: row + 0.5 - 3.1 };
}

/** Screen-space chips for the route midpoint and the exit end. */
export function drawGhostRouteChips(ctx, session, world, toScreen) {
  const proof = missionProof(session, world);
  if (!proof?.path?.length) return;
  const pinned = ghostChipWorld(world) || ghostChipWorld(session);
  let chipX;
  let chipY;
  if (pinned) {
    const screen = toScreen(pinned.x * TILE, TOP + pinned.y * TILE);
    chipX = screen.x;
    chipY = screen.y;
  } else {
    const chipW = 200;
    let best = null;
    for (const point of proof.path) {
      const screen = toScreen(point[0] * TILE, TOP + point[1] * TILE);
      if (screen.x < 420 || screen.x > 900 - chipW / 2 || screen.y < 188 || screen.y > 460) continue;
      const score = Math.hypot(screen.x - 660, screen.y - 320);
      if (!best || score < best.score) best = { screen, score };
    }
    const mid = best?.screen || toScreen(
      proof.path[Math.floor(proof.path.length * 0.5)][0] * TILE,
      TOP + proof.path[Math.floor(proof.path.length * 0.5)][1] * TILE,
    );
    chipX = Math.max(260, Math.min(900 - chipW / 2, mid.x));
    chipY = Math.max(168, mid.y - 34);
  }
  chipX = Math.max(250, Math.min(860, chipX));
  chipY = Math.max(156, Math.min(360, chipY));
  drawChip(ctx, chipX, chipY, 'GHOST ROUTE (proven)', {
    size: 15, color: '#FFFFFF', align: 'center',
  });
  const end = proof.path[proof.path.length - 1];
  const endScreen = toScreen(end[0] * TILE, TOP + end[1] * TILE);
  const exitVisible = endScreen.x > 8 && endScreen.x < CONFIG.logicalWidth - 8
    && endScreen.y > TOP && endScreen.y < CONFIG.logicalHeight - CONFIG.hudBottom;
  if (exitVisible) return;
  drawChip(ctx, Math.min(endScreen.x, 940), endScreen.y - 34, 'EXIT · UNSEEN', {
    size: 15, color: COLORS.gold, align: 'center',
  });
}

/** Compact tactical headline. Sits between the detection HUD and the polaroids. */
export function drawTacticalHeader(ctx, session, world) {
  const proof = missionProof(session, world);
  const { x, y, w, h } = HUD_CHROME.header;
  ctx.save();
  ctx.fillStyle = 'rgba(10,8,14,0.9)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 9);
  ctx.fill();
  ctx.strokeStyle = COLORS.border;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  drawTextOutlined(ctx, 'LEARN THE PATROLS', x + w / 2, y + 16, UI_FONT(22, 800), COLORS.text);
  const line = proof
    ? 'this floor has a proven unseen route'
    : 'find the unseen route to the EXIT';
  drawTextOutlined(ctx, line, x + w / 2, y + 34, UI_FONT(13, 700), proof ? COLORS.safe : COLORS.camera);
  ctx.restore();
}
