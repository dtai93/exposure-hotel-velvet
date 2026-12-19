/** Win screen: stamped grade, counting stats, corked prints, route replay. */

import { CONFIG } from '../config.js';
import { getLevel } from '../levels/level-index.js';
import { HOURS, NIGHTS, WINGS, applyMission } from '../levels/shift-variants.js';
import { MEDALS } from '../core/medals.js';
import { loadLevel } from '../world/level-loader.js';
import { recordLevelResult } from '../core/save-progress.js';
import {
  formatClock, guardsFromSession, photosFromSession, reportFromSession, routeFromSession,
  showcaseGuards, showcasePhotos, showcaseReport, showcaseRoute,
} from '../core/score-and-grade.js';
import { stillsFor } from '../player/photo-stills.js';
import { FONT, MONO, fillRound, strokeRound, setFont, hit, drawGhostBadge, createPointerEdge } from './ui-draw.js';
import { paintCork, paintPolaroid } from './polaroid-card.js';
import { paintGuardReport } from './guard-report.js';
import { paintRouteReplay } from './route-replay.js';

const BUTTONS = [
  { id: 'next', label: 'Next Floor' },
  { id: 'retry', label: 'Retry' },
  { id: 'album', label: 'Album' },
];

const INK = {
  S: ['#fff8e4', '#f0c14a', '#a86a12'],
  A: ['#ffffff', '#d5deea', '#7e94ac'],
  B: ['#f3fff8', '#b7e0c8', '#3e8a68'],
  C: ['#fff0e8', '#e0a090', '#8a5048'],
};

function buttonRects() {
  return BUTTONS.map((_, i) => ({ x: 250 + i * 270, y: 724, w: 246, h: 48 }));
}

function shown(final, time, showcase) {
  if (showcase) return final;
  const k = Math.max(0, Math.min(1, (time - 0.25) / 0.85));
  return final * (1 - (1 - k) ** 3);
}

function paintStamp(ctx, letter, pop) {
  const ink = INK[letter] || INK.C;
  ctx.save();
  ctx.translate(230, 196);
  ctx.rotate(-0.08);
  const scale = 0.86 + 0.14 * pop;
  ctx.scale(scale, scale);
  ctx.strokeStyle = letter === 'S' ? 'rgba(240,193,74,0.92)' : 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 6, 108, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 6, 98, 0, Math.PI * 2);
  ctx.stroke();
  setFont(ctx, 700, 12, MONO);
  ctx.fillStyle = letter === 'S' ? '#f0c14a' : '#f6f1e8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HOTEL VELVET', 0, -76);
  ctx.fillText('CLEARED', 0, 98);
  const grad = ctx.createLinearGradient(-30, -70, 30, 80);
  grad.addColorStop(0, ink[0]);
  grad.addColorStop(0.48, ink[1]);
  grad.addColorStop(1, ink[2]);
  ctx.font = '900 150px "Arial Black", "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = grad;
  ctx.shadowColor = letter === 'S' ? 'rgba(240,160,40,0.55)' : 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 14;
  ctx.fillText(letter, 0, 34);
  ctx.restore();
}

function paintStats(ctx, report, time, showcase) {
  const count = (value) => shown(value, time, showcase);
  const rows = [
    ['TIME', `${formatClock(count(report.timeSeconds))}  /  ${formatClock(report.parSeconds)}`],
    ['SPOTTED', String(Math.round(count(report.spotted)))],
    ['NEAR MISSES', String(Math.round(count(report.nearMisses)))],
    ['CLOSEST CALL', report.closestCall
      ? `${report.closestCall.tiles.toFixed(1)} tiles · ${report.closestCall.guard}'s sight`
      : '—'],
    ['ALERTS', String(Math.round(count(report.alerts)))],
    ['PHOTOS', String(Math.round(count(report.photos)))],
    ['AVG STARS', (Math.round(count(report.avgStars) * 10) / 10).toFixed(1)],
    ['GAG SHOTS', String(Math.round(count(report.gagShots)))],
    ['SCORE', Math.round(count(report.score)).toLocaleString('en-US')],
  ];
  rows.forEach((row, i) => {
    const y = 354 + i * 19;
    setFont(ctx, 700, 13, MONO);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#b7aa9c';
    ctx.fillText(row[0], 48, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = i === rows.length - 1 ? '#f0c14a' : '#f7f3ea';
    ctx.fillText(row[1], 436, y);
  });
}


function paintMedals(ctx, report) {
  const wing = WINGS.find((item) => item.id === report.wingId);
  const hour = HOURS.find((item) => item.id === (report.hourId || report.shiftId));
  const night = NIGHTS.find((item) => item.id === report.nightId);
  const label = report.legacy || report.shiftId === 'evening'
    ? 'EVENING'
    : [wing?.short, hour?.clock, night ? night.name.split(' ')[0] : ''].filter(Boolean).join(' · ');
  setFont(ctx, 800, 13, MONO);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e4c27a';
  ctx.fillText(`${label || 'EVENING'} · MEDALS`, 48, 530);
  MEDALS.forEach((medal, i) => {
    const earned = !!report.medals?.[medal.id];
    const x = 48 + i * 98;
    const y = 544;
    fillRound(ctx, x, y, 90, 26, 13, earned ? 'rgba(20,26,18,0.92)' : 'rgba(255,255,255,0.05)');
    strokeRound(ctx, x, y, 90, 26, 13, earned ? medal.color : 'rgba(255,255,255,0.18)', 1);
    setFont(ctx, 800, 10, MONO);
    ctx.textAlign = 'center';
    ctx.fillStyle = earned ? medal.color : '#8a8078';
    ctx.fillText(medal.name, x + 45, y + 13);
  });
}

export function createResultsScreen({ ctx, input, save, onNext, onRetry, onAlbum }) {
  const pointer = createPointerEdge();
  let report = null;
  let photos = [];
  let route = null;
  let guards = [];
  let world = null;
  let time = 0;
  let index = 0;
  let showcase = false;

  function choose(id) {
    if (id === 'next') onNext?.(report);
    else if (id === 'retry') onRetry?.(report);
    else onAlbum?.(report);
  }

  return {
    enter(params) {
      showcase = !!params?.showcase;
      const levelId = params?.levelId || params?.session?.levelId || 2;
      const spec = params?.session?.missionSpec || params?.shiftId || params?.session?.shiftId || 'evening';
      world = loadLevel(applyMission(getLevel(levelId), spec));
      report = showcase ? showcaseReport() : reportFromSession(params?.session, world);
      photos = showcase ? stillsFor(showcasePhotos()) : photosFromSession(params?.session, world);
      route = showcase ? showcaseRoute() : routeFromSession(params?.session, world);
      guards = showcase ? showcaseGuards() : guardsFromSession(params?.session, world);
      time = showcase ? 2.2 : 0;
      if (!showcase) recordLevelResult(save, { ...report, photos });
      index = 0;
      BUTTONS[0].label = report?.levelId >= 6 ? 'The Photos' : 'Next Floor';
      pointer.arm();
    },
    update(dt) {
      time += dt;
      const rects = buttonRects();
      const hover = rects.findIndex((rect) => hit(rect, input.mouse.x, input.mouse.y));
      if (hover >= 0) index = hover;
      if (input.pressed('ArrowLeft') || input.pressed('KeyA')) index = (index + BUTTONS.length - 1) % BUTTONS.length;
      if (input.pressed('ArrowRight') || input.pressed('KeyD')) index = (index + 1) % BUTTONS.length;
      const click = pointer.click(input);
      if (input.pressed('Enter') || input.pressed('Space')) choose(BUTTONS[index].id);
      else if (click && hover >= 0) choose(BUTTONS[hover].id);
      input.endFrame();
    },
    render() {
      if (!report || !world) return;
      const dpr = ctx.canvas.width / CONFIG.logicalWidth;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#100c10';
      ctx.fillRect(0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
      const glow = ctx.createRadialGradient(230, 190, 20, 230, 200, 280);
      glow.addColorStop(0, 'rgba(240,193,74,0.16)');
      glow.addColorStop(1, 'rgba(240,193,74,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 480, 420);
      setFont(ctx, 800, 13, MONO);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#e4c27a';
      ctx.fillText(`0${report.levelId}   ${report.name.toUpperCase()}`, 40, 32);
      ctx.textAlign = 'center';
      setFont(ctx, 800, 40, FONT);
      ctx.fillStyle = '#F4EDE0';
      ctx.fillText('GOT THE SHOT. NEVER SEEN.', 720, 30);
      ctx.strokeStyle = 'rgba(240,193,74,0.45)';
      ctx.beginPath();
      ctx.moveTo(36, 52);
      ctx.lineTo(1244, 52);
      ctx.stroke();
      const pop = showcase ? 1 : Math.max(0, Math.min(1, (time - 0.05) / 0.28));
      paintStamp(ctx, report.grade, pop);
      if (report.ghost) {
        ctx.save();
        ctx.translate(168, 318);
        ctx.scale(1.65, 1.65);
        drawGhostBadge(ctx, 0, 0);
        ctx.restore();
      }
      paintStats(ctx, report, time, showcase);
      paintMedals(ctx, report);
      paintGuardReport(ctx, guards, 48, 592);
      paintCork(ctx, 478, 68, 766, 236);
      photos.slice(0, 3).forEach((photo, i) => {
        paintPolaroid(ctx, { ...photo, rot: [-0.06, 0.04, -0.02][i] }, 508 + i * 246, 84, 176, 206);
      });
      fillRound(ctx, 478, 316, 766, 390, 0, '#120e10');
      paintRouteReplay(ctx, world, route, 478, 316, 766, 390, report.ghost);
      buttonRects().forEach((rect, i) => {
        const on = i === index;
        fillRound(ctx, rect.x, rect.y, rect.w, rect.h, 8, on ? 'rgba(255,79,154,0.22)' : 'rgba(255,255,255,0.04)');
        strokeRound(ctx, rect.x, rect.y, rect.w, rect.h, 8, on ? '#f0c14a' : 'rgba(255,255,255,0.16)', on ? 2 : 1);
        setFont(ctx, 700, 18, FONT);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#f7f3ea';
        ctx.fillText(BUTTONS[i].label, rect.x + rect.w / 2, rect.y + rect.h / 2);
      });
    },
  };
}
