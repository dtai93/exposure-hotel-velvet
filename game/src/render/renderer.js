import { CONFIG } from '../config.js';
import { drawAlertNet } from '../ai/alert-network.js';
import { drawCameraBodies, drawCameraCones } from '../ai/cctv-camera.js';
import { drawGadgetHud, drawGadgetWorld } from '../player/gadgets.js';
import { drawEarpiece } from '../story/earpiece-tofu.js';
import { drawStoryMarks } from '../story/targets-and-moments.js';
import { drawNpcGags, drawSpeechBubbles } from '../story/npc-gags.js';
import { drawHearingChrome, drawHearingFloor } from '../ai/hearing-and-noise.js';
import { drawDoorOverlays } from '../world/doors-and-keycards.js';
import { drawHidingJuice } from '../world/hiding-spots.js';
import { drawAimWorld, drawPhotoChrome, stampPendingPhoto } from '../player/camera-photography.js';
import { drawCameraHud, drawViewfinderChrome } from '../ui/hud-camera-overlay.js';
import { drawTacticalDim, drawTacticalOverlay } from '../ui/tactical-view.js';
import { drawFloorIntroBanner } from '../ui/floor-intro-banner.js';
import { drawLegendStrip } from '../ui/legend-strip.js';
import { drawSignatureHook } from '../ui/signature-hook.js';
import { drawTacticalSidebar } from '../ui/tactical-sidebar.js';
import { drawEtaPills, drawPatrolOverlays } from '../ui/patrol-overlays.js';
import { drawEventTicker } from '../ui/event-ticker.js';
import { drawGhostRouteChips, drawGhostRouteOverlay, drawTacticalHeader } from '../ui/ghost-route-overlay.js';
import { drawDetectionRecoveryUi, drawLastSeenMarkers } from '../ui/detection-recovery.js';
import { drawBlackoutFloor, drawBlackoutLabels, drawBlackoutTeach, drawRelightPaths } from '../systems/lamp-blackout.js';
import { playfield } from './playfield.js';
import { worldToScreen } from './follow-camera.js';
import {
  collectWorldLabels,
  drawExitGlow,
  drawWorldLabels,
  labelSafe,
  layoutWorldLabels,
} from '../ui/world-labels.js';
import { refreshPreview } from '../player/photo-scoring.js';
import { drawUniforms } from '../player/disguise.js';
import { drawAlertOverlay } from './alert-overlay.js';
import { paintCharacter, paintFlashlightPool, paintOverheadIcon } from './character-painter.js';
import { paintConeFills, paintCones } from './cone-painter.js';
import { applyFollowCamera } from './follow-camera.js';
import { createLightingCompositor } from './lighting-compositor.js';
import { createMaterialBakery } from './material-bakery.js';
import { createPostEffects } from './post-effects.js';
import { createWaterSurface } from './water-surface.js';
import { paintPropLift } from './prop-painter.js';
import { coverSlicedFurniture } from './prop-painter-furniture.js';
import { spriteSliced } from './frame-cull.js';

const S = CONFIG.tileSize;
const TOP = CONFIG.hudTop;
const FLOOR = {
  c: '#6b6560',
  ',': '#8a3148',
  _: '#a56b38',
  ':': '#e6dfd2',
  t: '#c5d0d8',
  '=': '#3e4752',
  '~': '#147f93',
};
const PROP_FILL = {
  A: '#8d97a6', B: '#6e5848', C: '#3e6d5c', E: '#3e4c6a', G: '#2c262b', H: '#7d6844', T: '#1b6e78',
};
const GUARD_COLOR = ['#ff5d6c', '#ffb020', '#49d6ff', '#d08cff', '#b6ff6a', '#ff8ad4'];
const DIR = { east: 0, south: Math.PI / 2, west: Math.PI, north: -Math.PI / 2, 'south-east': Math.PI / 4 };

function worldX(col) { return col * S; }
function worldY(row) { return TOP + row * S; }
function center(col, row) { return [worldX(col) + S / 2, worldY(row) + S / 2]; }

function floorColor(cell, level) {
  const key = cell.kind === 'shadow' ? level.defaultFloor : cell.floor;
  return FLOOR[key] ?? FLOOR[level.defaultFloor] ?? '#888';
}

function label(ctx, text, x, y, size, color) {
  ctx.font = `700 ${size}px Segoe UI, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(0,0,0,0.75)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function lightAngle(world, tileX, tileY) {
  let best = -Math.PI / 2;
  let bestD = Infinity;
  for (const light of world.lights ?? []) {
    const dx = light.col + 0.5 - tileX;
    const dy = light.row + 0.5 - tileY;
    const dist = dx * dx + dy * dy;
    if (dist < bestD && dist > 0.05) {
      bestD = dist;
      best = Math.atan2(dy, dx);
    }
  }
  return best;
}

function placeActor(actor, alpha) {
  const x = actor.prevX + (actor.x - actor.prevX) * alpha;
  const y = actor.prevY + (actor.y - actor.prevY) * alpha;
  actor.px = x * S;
  actor.py = TOP + y * S;
  return actor;
}

function shakeOffset(session, time) {
  if (!session?.shake) return { x: 0, y: 0 };
  const mag = 4 * Math.min(1, session.shake / 0.2);
  return { x: Math.sin(time * 74) * mag, y: Math.cos(time * 57) * mag };
}

/** Baked materials, people, cones, and routes when ?debug=1 or Tab is held. */
export function createDebugRenderer(ctx, canvas) {
  const bakery = createMaterialBakery();
  const water = createWaterSurface();
  const lighting = createLightingCompositor();
  const post = createPostEffects();
  let bakedRevision = 0;
  return {
    draw(world, frame, alpha = 1) {
      if ((world.bakeRevision || 0) !== bakedRevision) {
        bakedRevision = world.bakeRevision || 0;
        lighting.invalidate();
      }
      const dpr = canvas.width / CONFIG.logicalWidth;
      const time = frame.simTime || 0;
      const session = frame.session;
      const camera = session?.camera;
      const mapH = CONFIG.rows * S;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.clearRect(0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
      ctx.fillStyle = '#161028';
      ctx.fillRect(0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
      const baked = bakery.canvasFor(world);
      const shake = shakeOffset(session, time);
      const field = playfield();
      const view = field.view;
      ctx.save();
      ctx.beginPath();
      ctx.rect(view.x, view.y, view.w, view.h);
      ctx.clip();
      ctx.translate(field.ox, field.oy - TOP * field.scale);
      ctx.scale(field.scale, field.scale);
      ctx.beginPath();
      ctx.rect(0, TOP, CONFIG.logicalWidth, mapH);
      ctx.clip();
      ctx.translate(shake.x, shake.y);
      if (camera) applyFollowCamera(ctx, camera);
      ctx.drawImage(baked, 0, TOP, CONFIG.logicalWidth, mapH);
      ctx.save();
      ctx.translate(0, TOP);
      coverSlicedFurniture(ctx, world);
      ctx.restore();
      ctx.save();
      ctx.translate(0, TOP);
      water.draw(ctx, world, time);
      ctx.restore();
      if (session) {
        for (const actor of [session.ruby, ...session.cast]) placeActor(actor, alpha);
      }
      lighting.composite(ctx, world, time);
      ctx.save();
      ctx.translate(0, TOP);
      paintPropLift(ctx, world);
      ctx.restore();
      if (session?.ruby?.aiming) refreshPreview(session, world);
      if (session) {
        paintConeFills(ctx, session, time);
        const people = [session.ruby, ...session.cast];
        for (const actor of people) {
          actor.lightAngle = lightAngle(world, actor.px / S, (actor.py - TOP) / S);
        }
        people.sort((a, b) => a.py - b.py);
        drawHearingFloor(ctx, session);
        drawBlackoutFloor(ctx, session);
        drawRelightPaths(ctx, session);
        drawSneakRoute(ctx, session);
        drawCameraCones(ctx, session);
        paintCones(ctx, session, time);
        if (!frame.hideChrome) { drawPatrolOverlays(ctx, session, world); drawLastSeenMarkers(ctx, session, time); }
        const visiblePeople = people.filter((actor) => actor.id === 'ruby' || !spriteSliced(ctx, actor.px, actor.py, 28 * (actor.scale || 1)));
        for (const actor of visiblePeople) paintFlashlightPool(ctx, actor, time);
        drawUniforms(ctx, session.disguise, TOP, time);
        drawDoorOverlays(ctx, session, world, TOP, time);
        for (const actor of visiblePeople) paintCharacter(ctx, actor, time);
        for (const actor of visiblePeople) paintOverheadIcon(ctx, actor);
        drawNpcGags(ctx, session, time);
        drawGadgetWorld(ctx, session, frame.input, time);
        drawCameraBodies(ctx, session);
        drawHearingChrome(ctx, session, frame);
        drawAlertNet(ctx, session);
        drawHidingJuice(ctx, session, TOP);
        drawStoryMarks(ctx, session, world, time);
        drawAimWorld(ctx, session);
        if (!frame.hideChrome) drawExitGlow(ctx, world, session.time || time);
        const blend = camera?.blend || 0;
        drawTacticalDim(ctx, session);
        drawTacticalOverlay(ctx, session);
        if (!frame.hideChrome && blend > 0.45 && session.ghostRouteOn !== false) {
          drawGhostRouteOverlay(ctx, session, world, time);
        }
        if (frame.debug && blend < 0.45) {
          drawRoutes(ctx, world);
          drawProps(ctx, world);
          drawMarkers(ctx, world);
        }
      }
      ctx.restore();
      if (session) stampPendingPhoto(canvas, session);
      post.apply(ctx, world, time);
      drawAlertOverlay(ctx, session, time);
      if (frame.debug && frame.input?.mouse.inside) {
        const { x, y } = frame.input.mouse;
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x - 4, y - 4, 8, 8);
      }
      if (session && !frame.hideChrome) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(view.x, view.y, view.w, view.h);
        ctx.clip();
        drawBlackoutLabels(ctx, session);
        const labels = collectWorldLabels({ session, world, shotScene: session.shotScene });
        const placed = layoutWorldLabels(labels, session.camera, labelSafe(session));
        session.placedLabelRects = placed.map((label) => label.rect).filter(Boolean);
        drawWorldLabels(ctx, placed, session.ui?.time || 0);
        drawEtaPills(ctx, session, frame.save);
        if ((session.camera?.blend || 0) > 0.45) {
          if (session.ghostRouteOn !== false) {
            drawGhostRouteChips(ctx, session, world, (wx, wy) => worldToScreen(session.camera, wx, wy));
          }
          drawTacticalHeader(ctx, session, world);
        }
        drawSpeechBubbles(ctx, session);
        drawDetectionRecoveryUi(ctx, session, world, (wx, wy) => worldToScreen(session.camera, wx, wy), time);
        drawSignatureHook(ctx, session);
        drawLegendStrip(ctx, { session, save: frame.save });
        const bannerMinX = session.ruby?.aiming ? 332 : 0;
        const stagedMap = (session.camera?.blend || 0) > 0.45 || session.sneakRoute || session.coverPose;
        if (!stagedMap) drawFloorIntroBanner(ctx, session.ui?.time || 0, bannerMinX);
        ctx.restore();
      }
      if (!frame.hideChrome) {
        drawTacticalSidebar(ctx, session, world, frame.save);
        drawCameraHud(ctx, world, frame);
        drawBlackoutTeach(ctx, session);
        drawViewfinderChrome(ctx, session, time);
        drawPhotoChrome(ctx, session, time);
        drawEarpiece(ctx, session);
        drawGadgetHud(ctx, session);
        drawEventTicker(ctx, session);
      }
    },
  };
}

function drawWorld(ctx, world) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, TOP, CONFIG.logicalWidth, CONFIG.rows * S);
  ctx.clip();
  for (const row of world.tiles) {
    for (const cell of row) drawCell(ctx, cell, world);
  }
  drawLights(ctx, world);
  drawProps(ctx, world);
  drawRoutes(ctx, world);
  drawMarkers(ctx, world);
  ctx.restore();
}

function drawCell(ctx, cell, world) {
  const x = worldX(cell.col);
  const y = worldY(cell.row);
  if (cell.kind === 'wall') {
    ctx.fillStyle = '#1a1418';
    ctx.fillRect(x, y, S, S);
    ctx.fillStyle = '#4e3d38';
    ctx.fillRect(x, y, S, 5);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(x, y + S - 5, S, 5);
    return;
  }
  if (cell.kind === 'glass') {
    ctx.fillStyle = '#24343a';
    ctx.fillRect(x, y, S, S);
    ctx.fillStyle = 'rgba(190, 236, 242, 0.42)';
    ctx.fillRect(x + 3, y, S - 6, S);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(x + 8, y, 3, S);
    return;
  }
  const base = floorColor(cell, world);
  ctx.fillStyle = base;
  ctx.fillRect(x, y, S, S);
  if (cell.kind === 'shadow') {
    ctx.fillStyle = 'rgba(4, 6, 14, 0.62)';
    ctx.fillRect(x, y, S, S);
  }
  if (cell.floor === '=') {
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.moveTo(x, y + 10); ctx.lineTo(x + S, y + 10);
    ctx.moveTo(x, y + 22); ctx.lineTo(x + S, y + 22);
    ctx.stroke();
  }
  if (cell.kind === 'water') {
    ctx.fillStyle = '#178fa3';
    ctx.fillRect(x, y, S, S);
    const above = world.tiles[cell.row - 1]?.[cell.col];
    if (!above || above.kind !== 'water') {
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.fillRect(x, y, S, 5);
    }
  }
  if (cell.kind === 'column') {
    ctx.fillStyle = '#2a2428';
    ctx.beginPath();
    ctx.arc(x + S / 2, y + S / 2, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6a5c56';
    ctx.stroke();
  }
  if (cell.kind === 'door') {
    ctx.strokeStyle = '#e4c27a';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 4, y + 4, S - 8, S - 8);
  }
  if (cell.kind === 'keydoor') {
    ctx.fillStyle = '#3a2a30';
    ctx.fillRect(x + 6, y + 4, S - 12, S - 8);
    ctx.fillStyle = '#ff4050';
    ctx.fillRect(x + S - 10, y + 6, 4, 4);
  }
  if (cell.kind === 'hiding') drawHiding(ctx, cell, x, y);
  if (cell.kind === 'masker') {
    ctx.fillStyle = '#2a2030';
    ctx.beginPath();
    ctx.arc(x + S / 2, y + S / 2, 11, 0, Math.PI * 2);
    ctx.fill();
    label(ctx, 'M', x + S / 2, y + S / 2, 12, '#ffd0ea');
  }
  if (cell.kind === 'pickup') {
    ctx.fillStyle = cell.char === '$' ? '#e4c27a' : '#8d3050';
    ctx.beginPath();
    ctx.arc(x + S / 2, y + S / 2, 9, 0, Math.PI * 2);
    ctx.fill();
    label(ctx, cell.char === '$' ? '$' : cell.char, x + S / 2, y + S / 2, 12, '#1a1208');
  }
  if (cell.kind === 'start' || cell.kind === 'exit') {
    ctx.fillStyle = cell.kind === 'start' ? '#f0c14a' : '#1fad55';
    ctx.fillRect(x + 2, y + 2, S - 4, S - 4);
  }
}

function drawHiding(ctx, cell, x, y) {
  if (cell.char === 'p') {
    ctx.fillStyle = '#227246';
    ctx.beginPath();
    ctx.arc(x + S / 2, y + S / 2, 12, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.fillStyle = cell.char === 'u' ? '#8d3a52' : cell.char === 'l' ? '#8a847a' : '#6a4b34';
  ctx.fillRect(x + 4, y + 4, S - 8, S - 8);
  label(ctx, cell.char.toUpperCase(), x + S / 2, y + S / 2, 12, '#fff');
}

function drawLights(ctx, world) {
  for (const light of world.lights) {
    const [cx, cy] = center(light.col, light.row);
    const radius = light.radius * S;
    if (light.broken) {
      ctx.strokeStyle = '#ffb020';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.stroke();
      continue;
    }
    const alpha = light.dim ? 0.12 : 0.22;
    const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    gradient.addColorStop(0, hexAlpha(light.color, alpha));
    gradient.addColorStop(1, hexAlpha(light.color, 0));
    ctx.fillStyle = gradient;
    ctx.beginPath();
    if (light.cone === 'east') {
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, -0.45, 0.45);
      ctx.closePath();
    } else {
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    }
    ctx.fill();
    if (light.cone || light.type === 'underwater' || light.type === 'aquarium' || light.type === 'street' || light.type === 'city') continue;
    ctx.fillStyle = light.color;
    ctx.beginPath();
    ctx.arc(cx, cy, light.type === 'bulb' ? 2.5 : 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawProps(ctx, world) {
  for (const prop of world.props) {
    const x = worldX(prop.col);
    const y = worldY(prop.row);
    const w = prop.w * S;
    const h = prop.h * S;
    const fill = prop.fill || PROP_FILL[prop.char] || '#667';
    ctx.fillStyle = fill;
    if (prop.tiles === prop.w * prop.h) {
      ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
      if (prop.height === 'tall') {
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.fillRect(x + 1, y + 1, w - 2, 5);
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(x + 1, y + h - 7, w - 2, 6);
      }
    } else {
      for (let row = prop.row; row < prop.row + prop.h; row += 1) {
        for (let col = prop.col; col < prop.col + prop.w; col += 1) {
          if (world.tiles[row][col].char !== prop.char) continue;
          ctx.fillStyle = fill;
          ctx.fillRect(worldX(col), worldY(row), S, S);
        }
      }
    }
    ctx.strokeStyle = prop.height === 'low' ? 'rgba(255,255,255,0.75)' : 'rgba(0,0,0,0.65)';
    ctx.lineWidth = 2;
    ctx.setLineDash(prop.height === 'low' ? [5, 4] : []);
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    ctx.setLineDash([]);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 2, y + 2, w - 4, h - 4);
    ctx.clip();
    label(ctx, prop.label, x + w / 2, y + h / 2, h < 40 ? 10 : 13, '#fff');
    if (prop.note?.plate) {
      ctx.fillStyle = '#1a140c';
      ctx.fillRect(x + 6, y + h - 16, 58, 12);
      label(ctx, prop.note.plate, x + 35, y + h - 10, 8, '#f4f1ea');
    }
    ctx.restore();
  }
}

/** Faint dotted route from Ruby to the EXIT for review scenes. */
function drawSneakRoute(ctx, session) {
  const route = session?.sneakRoute;
  if (!route || route.length < 2) return;
  const zoom = Math.max(1, session.camera?.zoom || 1);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(125, 255, 208, 0.5)';
  ctx.lineWidth = 2.6 / zoom;
  ctx.setLineDash([2 / zoom, 8 / zoom]);
  ctx.beginPath();
  route.forEach((point, index) => {
    const x = point.x * S;
    const y = TOP + point.y * S;
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function drawRoutes(ctx, world) {
  world.guards.forEach((guard, index) => {
    const color = GUARD_COLOR[index % GUARD_COLOR.length];
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.setLineDash([2, 5]);
    ctx.beginPath();
    guard.route.forEach((point, i) => {
      const [x, y] = center(point.col, point.row);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    if (guard.route.length > 2) {
      const [x, y] = center(guard.route[0].col, guard.route[0].row);
      ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    guard.route.forEach((point, i) => {
      const [x, y] = center(point.col, point.row);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, i === 0 ? 8 : 5, 0, Math.PI * 2);
      ctx.fill();
      if (guard.route.length > 1) label(ctx, String(i + 1), x, y, 10, '#140e12');
    });
    const [hx, hy] = center(guard.route[0].col, guard.route[0].row);
    label(ctx, guard.name.toUpperCase(), hx, hy - 16, 11, color);
    const facing = DIR[guard.facing];
    if (facing != null) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(hx + Math.cos(facing) * 16, hy + Math.sin(facing) * 16);
      ctx.stroke();
    }
  });
  for (const target of world.targets) {
    const path = target.path ?? [];
    if (path.length > 1) {
      ctx.strokeStyle = 'rgba(232, 197, 107, 0.9)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      path.forEach((point, i) => {
        const [x, y] = center(point.col, point.row);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.setLineDash([]);
    }
    const home = path[0] ?? target.home;
    if (!home) continue;
    const [x, y] = center(home.col, home.row);
    ctx.fillStyle = '#f2d48a';
    ctx.beginPath();
    ctx.moveTo(x, y - 8);
    ctx.lineTo(x + 7, y + 6);
    ctx.lineTo(x - 7, y + 6);
    ctx.fill();
  }
}

function drawMarkers(ctx, world) {
  for (const moment of world.moments) {
    const [x, y] = center(moment.col, moment.row);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 7, y - 7, 14, 14);
    label(ctx, moment.evidence, x, y - 16, 11, '#fff');
  }
  for (const cam of world.cctv) {
    const [x, y] = center(cam.col, cam.row);
    const angle = DIR[cam.sweep] ?? 0;
    const half = (cam.sweepHalf * Math.PI) / 180;
    ctx.fillStyle = 'rgba(120, 210, 255, 0.1)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, 4.2 * S, angle - half, angle + half);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(190, 240, 255, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * 36, y + Math.sin(angle) * 36);
    ctx.stroke();
    ctx.fillStyle = '#d8f4ff';
    ctx.fillRect(x - 6, y - 4, 12, 8);
    label(ctx, 'CCTV', x, y - 14, 10, '#d8f4ff');
  }
  for (const zone of world.zones ?? []) {
    const [x, y] = center(zone.col, zone.row);
    ctx.font = '700 15px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillText(zone.name, x, y);
  }
  for (const light of world.lights) {
    if (!light.label) continue;
    const y = light.row <= 1 ? TOP + 20 : worldY(light.row) - 16;
    label(ctx, light.label, worldX(light.col) + S / 2, y, 16, light.color);
  }
  if (world.start) badge(ctx, 'START', world.start.col, world.start.row, '#f0c14a');
  if (world.exit) badge(ctx, 'EXIT', world.exit.col, world.exit.row, '#1fad55');
}

function badge(ctx, text, col, row, fill) {
  ctx.font = '700 14px Segoe UI, sans-serif';
  const width = ctx.measureText(text).width + 16;
  const height = 20;
  let x = worldX(col) + S / 2 - width / 2;
  let y = worldY(row) + S / 2 - height / 2;
  x = Math.max(6, Math.min(CONFIG.logicalWidth - width - 6, x));
  y = Math.max(TOP + 4, Math.min(TOP + CONFIG.rows * S - height - 4, y));
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, width, height);
  ctx.fillStyle = '#140e10';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + width / 2, y + height / 2);
}

function hexAlpha(hex, alpha) {
  const value = hex.replace('#', '');
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}
