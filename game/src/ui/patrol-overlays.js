/** Forecast overlays: dashed cone in 2s, waypoint ETA pills, CCTV sweep arc. */

import { CONFIG } from '../config.js';
import { coneSweepPreview, forecastFor, nextWaypointETA } from '../ai/patrol-forecast.js';
import { castCone } from '../ai/vision-cone.js';
import { worldToScreen } from '../render/follow-camera.js';
import { COLORS, UI_MONO, drawChip } from './ui-theme.js';
import { rankedGuards, watchPanelOn } from './watch-panel.js';

const TILE = CONFIG.tileSize;
const TOP = CONFIG.hudTop;

function tileToWorldPx(x, y) {
  return { x: x * TILE, y: TOP + y * TILE };
}

/** Dashed outline of where the nearest cones will point in two seconds. World space. */
export function drawPatrolOverlays(ctx, session, world) {
  if (!session?.cast || !world) return;
  const tactical = (session.camera?.blend || 0) > 0.45;
  const guards = rankedGuards(session).filter((guard) => guard.state === 'PATROL' || !guard.state);
  const shown = tactical ? guards : guards.slice(0, 3);
  ctx.save();
  for (const guard of shown) {
    const timeline = forecastFor(session, guard);
    if (!timeline) continue;
    const preview = coneSweepPreview(timeline, 2);
    if (!preview || !preview.looking) continue;
    const cone = castCone(world.tiles, preview.x, preview.y, preview.facing, preview.angle, preview.range);
    if (!cone.points?.length) continue;
    const zoom = session.camera?.zoom || 1;
    const close = (session.camera?.blend || 0) <= 0.45;
    ctx.strokeStyle = close ? 'rgba(255, 196, 110, 0.42)' : 'rgba(255, 196, 110, 0.72)';
    ctx.lineWidth = (close ? 1 : 1.2) / zoom;
    ctx.setLineDash([7 / zoom, 5 / zoom]);
    ctx.beginPath();
    const origin = tileToWorldPx(preview.x, preview.y);
    ctx.moveTo(origin.x, origin.y);
    for (const point of cone.points) {
      const px = tileToWorldPx(point.x, point.y);
      ctx.lineTo(px.x, px.y);
    }
    ctx.closePath();
    ctx.stroke();
  }
  ctx.setLineDash([]);
  if (tactical) drawCctvSweepArcs(ctx, session);
  ctx.restore();
}

function drawCctvSweepArcs(ctx, session) {
  for (const cam of session.cameras || []) {
    const center = tileToWorldPx(cam.x, cam.y);
    const radius = (cam.range || 9) * TILE;
    ctx.strokeStyle = 'rgba(158,216,255,0.55)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([3, 6]);
    ctx.beginPath();
    ctx.arc(center.x, center.y, radius, cam.base + (cam.winLo || -cam.half), cam.base + (cam.winHi || cam.half));
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

/** ETA pill at the next waypoint of the three nearest patrolling guards. Screen space. */
export function drawEtaPills(ctx, session, save) {
  if (!session?.cast || !watchPanelOn(session, save)) return [];
  const tactical = (session.camera?.blend || 0) > 0.45;
  const guards = rankedGuards(session)
    .filter((guard) => (guard.state === 'PATROL' || !guard.state) && (guard.route || []).length >= 2)
    .slice(0, tactical ? 8 : 3);
  const placed = [];
  for (const guard of guards) {
    const timeline = forecastFor(session, guard);
    if (!timeline) continue;
    const eta = nextWaypointETA(guard, timeline);
    if (eta == null) continue;
    const route = guard.route;
    const point = route[(guard.routeIndex || 0) % route.length];
    const worldPx = tileToWorldPx(point.col + 0.5, point.row + 0.5);
    const screen = worldToScreen(session.camera, worldPx.x, worldPx.y);
    if (screen.x < 30 || screen.x > 990 || screen.y < TOP + 24 || screen.y > 716) continue;
    const guardPx = tileToWorldPx(guard.x, guard.y);
    const guardScreen = worldToScreen(session.camera, guardPx.x, guardPx.y);
    ctx.save();
    ctx.strokeStyle = tactical ? 'rgba(201,211,224,0.5)' : 'rgba(201,211,224,0.22)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([2, 5]);
    ctx.beginPath();
    ctx.moveTo(guardScreen.x, guardScreen.y);
    ctx.lineTo(screen.x, screen.y);
    ctx.stroke();
    ctx.restore();
    const rect = drawChip(ctx, screen.x, screen.y - 26, `${guard.name || ''} ${eta.toFixed(1)}s`.trim(), {
      size: 13,
      font: UI_MONO(13, 700),
      color: COLORS.patrolDot,
      align: 'center',
    });
    placed.push({ ...rect, kind: 'eta', priority: 50, guardId: guard.id });
  }
  return placed;
}
