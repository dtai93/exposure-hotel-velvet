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
import { FONT, MONO, fillRound, strokeRound, setFont, hit, createPointerEdge } from './ui-draw.js';
import { SHOT_CHAPTERS } from './ui-theme.js';
import { computeContentStats } from './content-stats.js';
import { paintRouteReplay, paintLightTimeline } from './route-replay.js';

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

const MEDAL_LABEL = {
  ghost: 'UNSEEN',
  noGadgets: 'NO GADGETS',
  underPar: 'UNDER PAR',
  perfect: 'CLEAN SWEEP',
};

function buttonRects() {
  return BUTTONS.map((_, i) => ({ x: 20 + i * 292, y: 668, w: 280, h: 40 }));
}

function dossierOf(report, route) {
  const points = route?.points || [];
  const lit = points.filter((point) => point.lit || point.heat === 'sus' || point.heat === 'seen').length;
  const shadowFrac = points.length ? (points.length - lit) / points.length : 0.62;
  const time = report.timeSeconds || 0;
  return {
    shadow: report.shadowSeconds ?? time * shadowFrac,
    waited: report.waitedSeconds ?? 0,
    margin: report.lightMarginSeconds ?? Math.max(0, (report.parSeconds || 0) - time),
    tiles: report.closestCall?.tiles,
    guard: report.closestCall?.guard || 'the cone',
  };
}

function narrativeLines(report, stats) {
  const tiles = stats.tiles == null ? 'the open floor' : `${Number(stats.tiles).toFixed(1)} tiles`;
  const waited = stats.waited > 0 ? `waited ${stats.waited.toFixed(1)} s in your own dark,` : 'stayed in the dark,';
  return [
    `You cut the corridor breaker, ${waited}`,
    `and slipped past ${tiles} before the cone swept back.`,
  ];
}

function paintDossier(ctx, report, stats, showcase) {
  const x = 908;
  const ink = '#2a1730';
  const earned = MEDALS.filter((medal) => report.medals?.[medal.id]).length;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  let titleY = 36;
  if (showcase) {
    setFont(ctx, 800, 14, FONT);
    ctx.fillStyle = '#6b4a1e';
    ctx.fillText(SHOT_CHAPTERS.results, x, 16);
    titleY = 40;
  }
  setFont(ctx, 800, 17, FONT);
  ctx.fillStyle = '#8a5a12';
  ctx.fillText('EVIDENCE DOSSIER', x, titleY);
  setFont(ctx, 800, 44, FONT);
  ctx.fillStyle = ink;
  ctx.fillText(report.ghost ? 'GHOST' : 'SEEN', x, 90);
  ctx.fillStyle = '#2d3f8f';
  ctx.fillText(report.ghost ? 'UNSEEN' : 'SPOTTED', x, 142);
  ctx.fillStyle = '#b8860b';
  ctx.fillText(`GRADE ${report.grade || 'C'}`, x, 194);
  const rows = [
    ['TIME', formatClock(report.timeSeconds), `PAR ${formatClock(report.parSeconds)}`],
    ['SPOTTED', String(report.spotted ?? 0), 'guards at full sight'],
    ['IN SHADOW', `${stats.shadow.toFixed(1)} s`, 'off the cones'],
    ['WAITED', `${stats.waited.toFixed(1)} s`, 'in the dark you made'],
    ['LIGHT MARGIN', `${stats.margin.toFixed(1)} s`, 'before the par'],
  ];
  rows.forEach((row, i) => {
    const y = 232 + i * 52;
    setFont(ctx, 800, 15, FONT);
    ctx.fillStyle = '#6b4a1e';
    ctx.fillText(row[0], x, y);
    setFont(ctx, 800, 28, FONT);
    ctx.fillStyle = ink;
    ctx.fillText(row[1], x, y + 28);
    const numberW = ctx.measureText(row[1]).width;
    setFont(ctx, 800, 16, FONT);
    ctx.fillStyle = '#8a5a12';
    ctx.fillText(row[2], x + numberW + 12, y + 28);
  });
  const medalOrder = ['ghost', 'noGadgets', 'underPar', 'perfect'];
  medalOrder.forEach((id, i) => {
    const medal = MEDALS.find((item) => item.id === id);
    if (!medal) return;
    const on = !!report.medals?.[medal.id];
    const cx = x + 26 + (i % 2) * 180;
    const cy = 516 + Math.floor(i / 2) * 64;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    if (on) {
      const metal = ctx.createRadialGradient(cx - 7, cy - 8, 2, cx + 2, cy + 4, 26);
      metal.addColorStop(0, '#fff8dc');
      metal.addColorStop(0.4, '#f6c445');
      metal.addColorStop(0.76, '#d89a22');
      metal.addColorStop(1, '#8a5a12');
      ctx.fillStyle = metal;
    } else ctx.fillStyle = '#fff8e8';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = on ? '#fff4d2' : '#2a1730';
    ctx.stroke();
    setFont(ctx, 800, 13, FONT);
    ctx.textAlign = 'center';
    ctx.fillStyle = on ? '#1a120c' : '#6b4a1e';
    ctx.fillText(on ? 'GOLD' : '—', cx, cy + 1);
    ctx.textAlign = 'left';
    ctx.fillStyle = ink;
    const label = MEDAL_LABEL[medal.id] || medal.name;
    setFont(ctx, 800, 16, FONT);
    ctx.fillText(label, cx + 32, cy + 1);
  });
  setFont(ctx, 800, 15, FONT);
  ctx.fillStyle = ink;
  ctx.textAlign = 'left';
  const pool = computeContentStats().medals.toLocaleString('en-US');
  ctx.fillText(`${earned} MEDALS OF ${pool}`, x, 652);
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
      ctx.fillStyle = '#f4e8cf';
      ctx.fillRect(0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
      const wash = ctx.createRadialGradient(480, 340, 40, 520, 360, 780);
      wash.addColorStop(0, 'rgba(255, 252, 244, 0.4)');
      wash.addColorStop(1, 'rgba(140, 96, 40, 0.07)');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
      const stats = dossierOf(report, route);
      const lines = narrativeLines(report, stats);
      setFont(ctx, 800, 18, FONT);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#2a1730';
      ctx.fillText(lines[0], 20, 18);
      ctx.fillText(lines[1], 20, 40);
      ctx.strokeStyle = '#b8893a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(20, 54);
      ctx.lineTo(888, 54);
      ctx.stroke();
      setFont(ctx, 800, 16, FONT);
      ctx.fillStyle = '#8a5a12';
      ctx.fillText('ROUTE REPLAY', 20, 66);
      const mapX = 20;
      const mapY = 78;
      const mapW = 868;
      const mapH = 468;
      fillRound(ctx, mapX, mapY, mapW, mapH, 8, '#efe4cc');
      paintRouteReplay(ctx, world, route, mapX, mapY, mapW, mapH, report.ghost, {
        noir: true,
        paper: true,
        beats: route?.beats,
        pad: 6,
        topInset: 6,
        bottomInset: 6,
        beatR: 16,
        beatFont: 18,
        exitFont: 15,
      });
      strokeRound(ctx, mapX, mapY, mapW, mapH, 8, '#b8893a', 3);
      paintLightTimeline(ctx, route, report, mapX, 556, mapW, 54, showcase ? { breakerAt: 7 / 12 } : {});
      setFont(ctx, 800, 13.5, FONT);
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#2a1730';
      ctx.textAlign = 'left';
      ctx.fillText('SHADOW', 20, 632);
      ctx.fillStyle = '#2f3a66';
      ctx.fillRect(108, 626, 22, 10);
      ctx.fillStyle = '#2a1730';
      ctx.fillText('LIGHT', 140, 632);
      ctx.fillStyle = '#f5b62b';
      ctx.fillRect(196, 626, 22, 10);
      ctx.fillStyle = '#2a1730';
      ctx.fillText('Ruby in the dark', 228, 632);
      paintDossier(ctx, report, stats, showcase);
      buttonRects().forEach((rect, i) => {
        const next = BUTTONS[i].id === 'next';
        const on = i === index;
        fillRound(ctx, rect.x, rect.y, rect.w, rect.h, 8, next ? '#f6c445' : '#fff8e8');
        strokeRound(ctx, rect.x, rect.y, rect.w, rect.h, 8, next ? '#8a5a12' : '#2a1730', on ? 2.5 : 2);
        setFont(ctx, 800, 17, FONT);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#2a1730';
        ctx.fillText(BUTTONS[i].label, rect.x + rect.w / 2, rect.y + rect.h / 2);
      });
      void time;
      void showcase;
      void photos;
      void guards;
    },
  };
}
