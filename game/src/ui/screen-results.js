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
  return BUTTONS.map((_, i) => ({ x: 36 + i * 286, y: 668, w: 272, h: 36 }));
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

function paintDossier(ctx, report, stats) {
  const x = 900;
  const earned = MEDALS.filter((medal) => report.medals?.[medal.id]).length;
  setFont(ctx, 800, 13, MONO);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e4c27a';
  ctx.fillText('EVIDENCE DOSSIER', x, 28);
  setFont(ctx, 800, 28, FONT);
  ctx.fillStyle = '#f6f1e8';
  ctx.fillText(report.ghost ? 'GHOST' : 'SEEN', x, 68);
  setFont(ctx, 800, 16, MONO);
  ctx.fillStyle = '#8eb4ff';
  ctx.fillText(report.ghost ? 'UNSEEN' : 'SPOTTED', x + 148, 66);
  setFont(ctx, 900, 64, FONT);
  ctx.fillStyle = '#f4c97a';
  ctx.fillText(report.grade || 'C', x, 128);
  setFont(ctx, 700, 13, MONO);
  ctx.fillStyle = '#f4e6c4';
  ctx.fillText('GRADE', x + 58, 112);
  const rows = [
    ['CLEAR', `${formatClock(report.timeSeconds)}  /  PAR ${formatClock(report.parSeconds)}`],
    ['IN SHADOW', `${stats.shadow.toFixed(1)} s`],
    ['WAITED', `${stats.waited.toFixed(1)} s`],
    ['LIGHT MARGIN', `${stats.margin.toFixed(1)} s`],
    ['CLOSEST SIGHT', stats.tiles == null ? '—' : `${Number(stats.tiles).toFixed(1)} tiles`],
  ];
  rows.forEach((row, i) => {
    const y = 176 + i * 36;
    setFont(ctx, 700, 11, MONO);
    ctx.fillStyle = '#b9afa2';
    ctx.fillText(row[0], x, y);
    setFont(ctx, 800, 16, MONO);
    ctx.fillStyle = '#f6f1e8';
    ctx.fillText(row[1], x, y + 16);
  });
  const medalOrder = ['ghost', 'noGadgets', 'underPar', 'perfect'];
  medalOrder.forEach((id, i) => {
    const medal = MEDALS.find((item) => item.id === id);
    if (!medal) return;
    const on = !!report.medals?.[medal.id];
    const cx = x + 36 + (i % 2) * 160;
    const cy = 390 + Math.floor(i / 2) * 78;
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    if (on) {
      const metal = ctx.createRadialGradient(cx - 7, cy - 8, 2, cx + 2, cy + 4, 24);
      metal.addColorStop(0, '#fff8dc');
      metal.addColorStop(0.4, '#f6c445');
      metal.addColorStop(0.76, '#d89a22');
      metal.addColorStop(1, '#8a5a12');
      ctx.fillStyle = metal;
    } else ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fill();
    if (on) {
      ctx.save();
      ctx.globalAlpha = 0.42;
      ctx.fillStyle = '#fff6d0';
      ctx.beginPath();
      for (let k = 0; k < 8; k += 1) {
        const ang = -Math.PI / 2 + (k * Math.PI) / 4;
        const rad = k % 2 === 0 ? 9 : 3.6;
        const sx = cx + Math.cos(ang) * rad;
        const sy = cy + Math.sin(ang) * rad;
        if (k === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx - 4, cy - 5, 10, Math.PI * 1.15, Math.PI * 1.75);
      ctx.stroke();
    }
    ctx.lineWidth = 2;
    ctx.strokeStyle = on ? '#fff4d2' : 'rgba(255,255,255,0.2)';
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.stroke();
    setFont(ctx, 800, 10, MONO);
    ctx.textAlign = 'center';
    ctx.fillStyle = on ? '#1a120c' : '#8d8478';
    ctx.fillText(on ? 'GOLD' : '—', cx, cy + 1);
    ctx.textAlign = 'left';
    ctx.fillStyle = on ? '#f6f1e8' : '#8d8478';
    const label = MEDAL_LABEL[medal.id] || medal.name;
    setFont(ctx, 800, 11, MONO);
    ctx.fillText(label, cx + 30, cy + 1);
  });
  setFont(ctx, 700, 12, MONO);
  ctx.fillStyle = '#e4c27a';
  ctx.textAlign = 'left';
  const pool = computeContentStats().medals.toLocaleString('en-US');
  ctx.fillText(`${earned} MEDALS OF ${pool}`, x, 560);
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
      const bg = ctx.createLinearGradient(0, 0, 0, CONFIG.logicalHeight);
      bg.addColorStop(0, '#241438');
      bg.addColorStop(0.5, '#2a1828');
      bg.addColorStop(1, '#140e18');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
      const stats = dossierOf(report, route);
      const lines = narrativeLines(report, stats);
      setFont(ctx, 700, 15, FONT);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#f4e6c4';
      ctx.fillText(lines[0], 36, 28);
      ctx.fillText(lines[1], 36, 50);
      ctx.strokeStyle = 'rgba(201, 163, 90, 0.45)';
      ctx.beginPath();
      ctx.moveTo(36, 68);
      ctx.lineTo(876, 68);
      ctx.stroke();
      fillRound(ctx, 36, 80, 840, 400, 8, '#1a1230');
      paintRouteReplay(ctx, world, route, 36, 80, 840, 400, report.ghost, { noir: true, beats: route?.beats });
      paintLightTimeline(ctx, route, report, 36, 492, 840, 32);
      setFont(ctx, 700, 11, MONO);
      ctx.fillStyle = '#b9afa2';
      ctx.textAlign = 'left';
      ctx.fillText('SHADOW', 36, 540);
      ctx.fillStyle = '#1a2748';
      ctx.fillRect(88, 534, 18, 8);
      ctx.fillStyle = '#b9afa2';
      ctx.fillText('LIGHT', 120, 540);
      ctx.fillStyle = '#f4c97a';
      ctx.fillRect(164, 534, 18, 8);
      ctx.fillStyle = '#8eb4ff';
      ctx.fillText('Ruby in the dark', 196, 540);
      paintDossier(ctx, report, stats);
      buttonRects().forEach((rect, i) => {
        const on = i === index;
        fillRound(ctx, rect.x, rect.y, rect.w, rect.h, 8, on ? 'rgba(244, 201, 122, 0.22)' : 'rgba(255,255,255,0.04)');
        strokeRound(ctx, rect.x, rect.y, rect.w, rect.h, 8, on ? '#f4c97a' : 'rgba(255,255,255,0.16)', on ? 2 : 1);
        setFont(ctx, 700, 16, FONT);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#f7f3ea';
        ctx.fillText(BUTTONS[i].label, rect.x + rect.w / 2, rect.y + rect.h / 2);
      });
      void time;
      void showcase;
      void photos;
      void guards;
    },
  };
}
