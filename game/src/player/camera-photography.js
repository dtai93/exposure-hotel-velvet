/** Betsy: aim cone, zoom, shutter, flash, film and the polaroid that comes out. */
import { CONFIG } from '../config.js';
import { emitFlashBurst, emitShutter } from '../ai/hearing-and-noise.js';
import { updateCameraCone } from '../ai/vision-cone.js';
import { worldToScreen } from '../render/follow-camera.js';
import { setFlashLamp } from '../render/lighting-compositor.js';
import { refreshPreview, starText } from './photo-scoring.js';
import { acceptShot, say } from '../story/targets-and-moments.js';

const STAR_LINE = [
  '',
  "That's mostly elbow.",
  'Blurry. Like Bigfoot.',
  'Usable. Lawyer-acceptable.',
  'Crisp! Frame it.',
  'FIVE STARS. Pulitzer. Pulitzer!',
];

function makeCanvas(width, height) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  return { canvas, ctx };
}

export function createPhotography() {
  return {
    raise: 0,
    flashOn: false,
    film: CONFIG.camera.filmPerLevel,
    filmMax: CONFIG.camera.filmPerLevel,
    latch: false,
    edge: 0,
    lamp: 0,
    zoomKick: 0,
    aim: { x: 640, y: 420 },
    preview: null,
    pending: null,
    shots: [],
    show: null,
    popups: [],
    filmWarned: false,
    empty: false,
  };
}

function metres(tiles) {
  return `${(tiles * 1.15).toFixed(1)}m`;
}

function zoomLens(session, input) {
  if (!input.mouse.wheel) return;
  const next = Math.max(0, Math.min(1, session.lens.t - input.mouse.wheel * 0.08));
  session.lens.t = next;
  session.lens.mm = Math.round(CONFIG.camera.zoomMinMm + next * (CONFIG.camera.zoomMaxMm - CONFIG.camera.zoomMinMm));
}

function queuePopup(photo, text, color) {
  photo.popups.unshift({ text, color, life: 1.6, age: 0 });
  photo.popups = photo.popups.slice(0, 3);
}

function takeShot(session, world, input) {
  const photo = session.photo;
  const ruby = session.ruby;
  const preview = refreshPreview(session, world);
  const best = preview?.best;
  const shot = {
    preview,
    qualified: preview?.qualified || [],
    gag: preview?.gag || null,
    thumb: null,
    stars: best?.score.stars || 1,
    label: best?.subject.name || 'Empty frame',
    key: !!best?.score.key,
    caption: best?.subject.name || 'Nothing much',
    age: 0,
  };
  photo.shots.push(shot);
  photo.show = shot;
  photo.film -= 1;
  photo.edge = 0.06;
  photo.zoomKick = 0.1;
  session.stats.photos = (session.stats.photos || 0) + 1;
  emitShutter(session, ruby.x, ruby.y);
  if (photo.flashOn) {
    emitFlashBurst(session, world, ruby.x, ruby.y);
    photo.lamp = 0.15;
    session.stats.flashes = (session.stats.flashes || 0) + 1;
    setFlashLamp({
      x: ruby.x * CONFIG.tileSize,
      y: ruby.y * CONFIG.tileSize,
      power: 1,
    });
  }
  const gained = acceptShot(session, shot);
  if (shot.gag) {
    session.stats.gagShots = (session.stats.gagShots || 0) + 1;
    session.stats.gagScore = (session.stats.gagScore || 0) + 500;
    queuePopup(photo, 'GAG SHOT +500', '#ffd56a');
    say(session, 'Gag shot. The album just got funnier.');
  } else if (gained) {
    queuePopup(photo, `+${starText(shot.stars)} EVIDENCE`, '#f2d48a');
  } else if (best) {
    say(session, STAR_LINE[shot.stars] || STAR_LINE[1]);
  } else {
    say(session, 'That one is mostly carpet.');
  }
  if (photo.film === 2 && !photo.filmWarned) {
    photo.filmWarned = true;
    say(session, "Two shots left. Make them count.");
  }
  if (photo.film <= 0) photo.empty = true;
  void input;
}

/** RMB is handled by Ruby. This owns the wheel, the shutter, the flash and the live stars. */
export function updatePhotography(session, input, world, dt) {
  const photo = session.photo;
  const ruby = session.ruby;
  if (!photo || !ruby || session.busted) {
    setFlashLamp(null);
    return;
  }
  zoomLens(session, input);
  const want = ruby.aiming ? 1 : 0;
  photo.raise += (want - photo.raise) * Math.min(1, dt / 0.07);
  if (photo.edge > 0) photo.edge = Math.max(0, photo.edge - dt);
  if (photo.zoomKick > 0) photo.zoomKick = Math.max(0, photo.zoomKick - dt);
  if (photo.lamp > 0) photo.lamp = Math.max(0, photo.lamp - dt);
  if (input.pressed('KeyF')) photo.flashOn = !photo.flashOn;
  if (photo.lamp > 0) {
    setFlashLamp({
      x: ruby.x * CONFIG.tileSize,
      y: ruby.y * CONFIG.tileSize,
      power: photo.lamp / 0.15,
    });
  } else setFlashLamp(null);

  if (input.mouse.inside || input.mouse.right) {
    photo.aim = { x: input.mouse.x, y: input.mouse.y };
  }
  updateCameraCone(ruby, world.tiles, session.lens?.t || 0);
  if (ruby.aiming) refreshPreview(session, world);
  else photo.preview = null;

  const click = input.mouse.left && !photo.latch;
  photo.latch = !!input.mouse.left;
  if (click && ruby.aiming) {
    if (photo.film > 0) {
      photo.pending = { aim: { ...photo.aim }, shot: true };
      takeShot(session, world, input);
    } else {
      say(session, "Betsy's empty. That's the whole roll.");
      photo.edge = 0.04;
    }
  }
  if (photo.show) {
    photo.show.age += dt;
    if (photo.show.age > 3.4) photo.show = null;
  }
  for (const popup of photo.popups) {
    popup.age += dt;
    popup.life -= dt;
  }
  photo.popups = photo.popups.filter((popup) => popup.life > 0);
  session.film = photo.film;
  const liveStars = photo.preview?.best?.score?.stars;
  if (liveStars) session.lastStars = liveStars;
}

/** After the world is on the canvas, crop the real frame around the aim point. */
export function stampPendingPhoto(canvas, session) {
  const photo = session?.photo;
  const pending = photo?.pending;
  if (!pending?.shot) return;
  photo.pending = null;
  const shot = photo.show;
  if (!shot || typeof document === 'undefined') return;
  const dpr = canvas.width / CONFIG.logicalWidth;
  const sw = 320;
  const sh = 240;
  const aim = pending.aim || photo.aim;
  let sx = aim.x - sw / 2;
  let sy = aim.y - sh / 2;
  sx = Math.max(0, Math.min(CONFIG.logicalWidth - sw, sx));
  sy = Math.max(CONFIG.hudTop, Math.min(CONFIG.hudTop + CONFIG.rows * CONFIG.tileSize - sh, sy));
  const frame = makeCanvas(sw, sh);
  if (!frame) return;
  frame.ctx.drawImage(canvas, sx * dpr, sy * dpr, sw * dpr, sh * dpr, 0, 0, sw, sh);
  shot.thumb = frame.canvas;
  for (const hit of shot.qualified || []) {
    const item = session.story?.evidence?.find((entry) => entry.id === hit.subject.evidenceId);
    if (item?.got) item.thumb = frame.canvas;
  }
}

/** Call after the follow camera has snapped, so the review reticle sits on the subject. */
export function pinAim(session) {
  const photo = session?.photo;
  const ruby = session?.ruby;
  if (!photo || !ruby?.aiming || !session.camera) return;
  photo.raise = 1;
  const best = photo.preview?.best?.subject;
  const dist = best ? Math.hypot(best.x - ruby.x, best.y - ruby.y) : 4;
  const x = best ? best.x : ruby.x + Math.cos(ruby.facing || 0) * dist;
  const y = best ? best.y : ruby.y + Math.sin(ruby.facing || 0) * dist;
  photo.aim = worldToScreen(session.camera, x * CONFIG.tileSize, CONFIG.hudTop + y * CONFIG.tileSize);
}

const TOP = CONFIG.hudTop;
const TILE = CONFIG.tileSize;

function corner(ctx, x, y, dx, dy) {
  ctx.beginPath();
  ctx.moveTo(x + dx * 22, y);
  ctx.lineTo(x, y);
  ctx.lineTo(x, y + dy * 22);
  ctx.stroke();
}

/** Darken outside the cone and bracket whoever is in the frame. World space, inside the camera. */
export function drawAimWorld(ctx, session) {
  const ruby = session?.ruby;
  const photo = session?.photo;
  const raise = photo?.raise || 0;
  if (!ruby?.aiming || raise < 0.04 || !ruby.aimCone?.points?.length || ruby.px == null) return;
  ctx.save();
  ctx.fillStyle = `rgba(4, 8, 16, ${0.08 * raise})`;
  ctx.beginPath();
  ctx.rect(0, TOP, CONFIG.logicalWidth, CONFIG.rows * TILE);
  ctx.moveTo(ruby.px, ruby.py);
  for (const point of ruby.aimCone.points) ctx.lineTo(point.x * TILE, TOP + point.y * TILE);
  ctx.closePath();
  ctx.fill('evenodd');
  ctx.restore();
  const marks = session.photo.preview?.scored || [];
  ctx.save();
  ctx.lineWidth = 1.7;
  ctx.strokeStyle = 'rgba(232, 244, 255, 0.95)';
  for (const hit of marks) {
    if (!hit.score.key && hit !== session.photo.preview.best) continue;
    const x = hit.subject.x * TILE;
    const y = TOP + hit.subject.y * TILE;
    const r = hit.subject.kind === 'object' ? 12 : 15;
    corner(ctx, x - r, y - r, 1, 1);
    corner(ctx, x + r, y - r, -1, 1);
    corner(ctx, x - r, y + r, 1, -1);
    corner(ctx, x + r, y + r, -1, -1);
  }
  ctx.restore();
}

function readout(session) {
  const mm = session.lens?.mm || 28;
  const stop = (1.8 + ((mm - 28) / 172) * 2.4).toFixed(1);
  const speed = mm > 135 ? '1/125' : '1/60';
  const iso = session.photo.flashOn ? 'ISO 400' : 'ISO 3200';
  return `${iso}   f/${stop}   ${speed}`;
}

function drawBrackets(ctx, raise) {
  const slide = (1 - raise) * 24;
  const x0 = 10 - slide;
  const y0 = TOP + 8 - slide;
  const x1 = CONFIG.logicalWidth - 10 + slide;
  const y1 = TOP + CONFIG.rows * TILE - 8 + slide;
  ctx.strokeStyle = `rgba(214, 232, 255, ${0.35 + raise * 0.6})`;
  ctx.lineWidth = 2;
  corner(ctx, x0, y0, 1, 1);
  corner(ctx, x1, y0, -1, 1);
  corner(ctx, x0, y1, 1, -1);
  corner(ctx, x1, y1, -1, -1);
}

function drawReticle(ctx, session) {
  const photo = session.photo;
  const aim = photo.aim || { x: 640, y: 400 };
  const best = photo.preview?.best;
  ctx.save();
  ctx.translate(aim.x, aim.y);
  ctx.strokeStyle = 'rgba(236, 246, 255, 0.95)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-24, 0); ctx.lineTo(-8, 0);
  ctx.moveTo(8, 0); ctx.lineTo(24, 0);
  ctx.moveTo(0, -24); ctx.lineTo(0, -8);
  ctx.moveTo(0, 8); ctx.lineTo(0, 24);
  ctx.stroke();
  ctx.font = '700 13px Consolas, "Courier New", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const name = best?.subject.name || 'NO SUBJECT';
  const dist = best ? metres(best.score.dist) : '';
  const label = dist ? `${name}  ${dist}` : name;
  const stars = best ? starText(best.score.stars || 0) : '';
  ctx.font = '700 15px Segoe UI, sans-serif';
  const starW = stars ? ctx.measureText(stars).width : 0;
  ctx.font = '700 13px Consolas, "Courier New", monospace';
  const boxW = Math.max(ctx.measureText(label).width, starW) + 18;
  ctx.fillStyle = 'rgba(8, 10, 14, 0.82)';
  ctx.beginPath();
  ctx.roundRect(22, best ? -42 : -28, boxW, best ? 40 : 18, 6);
  ctx.fill();
  ctx.fillStyle = '#f4f8ff';
  ctx.fillText(label, 30, best ? -30 : -19);
  if (best) {
    ctx.fillStyle = '#f0d48a';
    ctx.font = '700 15px Segoe UI, sans-serif';
    ctx.fillText(stars, 30, -14);
  }
  if (best?.score.key) {
    ctx.font = '800 11px Segoe UI, sans-serif';
    const tag = best.subject.gag ? 'GAG SHOT' : 'KEY MOMENT';
    const tagW = ctx.measureText(tag).width + 12;
    ctx.fillStyle = best.subject.gag ? '#ffb020' : '#ff5d6c';
    ctx.beginPath();
    ctx.roundRect(22, 6, tagW, 16, 4);
    ctx.fill();
    ctx.fillStyle = '#1a0c10';
    ctx.fillText(tag, 28, 14);
  }
  ctx.restore();
}

function boardName(label) {
  const rules = [
    [/plate/i, 'PLATE'],
    [/kiss/i, 'KISS'],
    [/register/i, 'REGISTER'],
    [/toast/i, 'TOAST'],
    [/ticket/i, 'TICKET'],
    [/envelope/i, 'ENVELOPE'],
    [/tub|holding/i, 'HANDS'],
    [/folder/i, 'FOLDER'],
    [/handshake/i, 'SHAKE'],
    [/bug|audio|conversation/i, 'AUDIO'],
    [/pumphrey|licence|license|toledo/i, 'I.D.'],
    [/sign/i, 'SIGNING'],
  ];
  for (const [re, name] of rules) if (re.test(label || '')) return name;
  return (label || 'SHOT').slice(0, 8).toUpperCase();
}

function drawEvidence(ctx, session) {
  const items = session.story?.evidence || [];
  if (!items.length) return;
  const gap = 8;
  const w = 58;
  const h = 68;
  let x = CONFIG.logicalWidth - 16 - items.length * w - (items.length - 1) * gap;
  const y = 54;
  items.forEach((item, index) => {
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(index % 2 === 0 ? -0.035 : 0.04);
    ctx.fillStyle = '#f7f4ee';
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 3);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.rect(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4);
    ctx.clip();
    ctx.fillStyle = item.got ? '#1a1c22' : 'rgba(20, 16, 18, 0.08)';
    ctx.fillRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 28);
    if (item.got && item.thumb) {
      ctx.drawImage(item.thumb, -w / 2 + 4, -h / 2 + 4, w - 8, h - 28);
    } else if (!item.got) {
      ctx.strokeStyle = 'rgba(40, 32, 28, 0.45)';
      ctx.setLineDash([3, 3]);
      ctx.strokeRect(-w / 2 + 7, -h / 2 + 7, w - 14, h - 34);
      ctx.setLineDash([]);
    }
    ctx.fillStyle = '#2a241c';
    ctx.font = '800 9px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(boardName(item.label), 0, h / 2 - 16);
    ctx.fillStyle = item.got ? '#a07820' : '#8a8174';
    ctx.font = '700 8px Segoe UI, sans-serif';
    ctx.fillText(item.got ? starText(item.stars) : (item.required ? 'NEED' : 'OPT'), 0, h / 2 - 6);
    ctx.restore();
    ctx.restore();
    x += w + gap;
  });
}

function drawPolaroid(ctx, session, time) {
  const shot = session.photo.show;
  if (!shot) return;
  const age = shot.age || 0;
  const slide = Math.min(1, age / 0.28);
  const develop = Math.min(1, Math.max(0, (age - 0.15) / 1.15));
  const x = CONFIG.logicalWidth + 40 - slide * 230;
  const y = 150;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-4 * Math.PI / 180);
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(8, 10, 176, 214);
  ctx.fillStyle = '#f6f3ec';
  ctx.fillRect(0, 0, 176, 214);
  ctx.fillStyle = '#111318';
  ctx.fillRect(12, 12, 152, 124);
  if (shot.thumb) ctx.drawImage(shot.thumb, 12, 12, 152, 124);
  ctx.fillStyle = `rgba(255,255,255,${1 - develop})`;
  ctx.fillRect(12, 12, 152, 124);
  ctx.fillStyle = '#3a342c';
  ctx.font = 'italic 15px "Segoe Script", "Comic Sans MS", cursive';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const caption = shot.caption || shot.label;
  ctx.fillText(caption.length > 22 ? `${caption.slice(0, 21)}…` : caption, 14, 156);
  const shown = Math.min(shot.stars || 0, Math.floor(develop * 5 + 0.001));
  ctx.font = '700 16px Segoe UI, sans-serif';
  ctx.fillStyle = '#c4a15a';
  ctx.fillText(starText(shown), 14, 182);
  if ((shot.stars || 0) >= 5 && develop > 0.85) {
    ctx.globalAlpha = 0.45 + 0.4 * Math.sin((time || 0) * 10);
    ctx.fillStyle = '#fff4c4';
    ctx.fillText('✦', 118, 180);
  }
  ctx.restore();
}

function drawPopup(ctx, popup) {
  const intro = Math.min(1, popup.age / 0.16);
  ctx.save();
  ctx.globalAlpha = Math.min(1, popup.life * 2) * intro;
  ctx.translate(CONFIG.logicalWidth / 2, 92);
  ctx.scale(0.92 + intro * 0.08, 0.92 + intro * 0.08);
  ctx.font = '800 22px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(8,6,10,0.8)';
  ctx.strokeText(popup.text, 0, 0);
  ctx.fillStyle = popup.color || '#fff';
  ctx.fillText(popup.text, 0, 0);
  ctx.restore();
}

/** Screen-space camera chrome: brackets, reticle, film, evidence, polaroid. */
export function drawPhotoChrome(ctx, session, time) {
  const photo = session?.photo;
  if (!photo) return;
  drawEvidence(ctx, session);
  const raise = photo.raise || 0;
  if (raise > 0.03 && session.ruby?.aiming) {
    drawBrackets(ctx, raise);
    drawReticle(ctx, session);
    ctx.save();
    ctx.globalAlpha = raise;
    ctx.fillStyle = 'rgba(8, 10, 16, 0.72)';
    ctx.beginPath();
    ctx.roundRect(16, TOP + 12, 228, 46, 8);
    ctx.fill();
    ctx.fillStyle = '#ff4d5a';
    ctx.beginPath();
    ctx.arc(30, TOP + 26, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '700 12px Consolas, "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f4f7fb';
    ctx.fillText(`LIVE   EXP ${String(photo.film).padStart(2, '0')}/${photo.filmMax}`, 40, TOP + 26);
    ctx.fillStyle = '#d5deea';
    ctx.fillText(`${session.lens?.mm || 28}mm   ${readout(session)}`, 28, TOP + 44);
    ctx.fillStyle = photo.flashOn ? '#ffe08a' : '#8d98a8';
    ctx.textAlign = 'right';
    ctx.fillText(photo.flashOn ? '⚡ ON' : '⚡ OFF', 236, TOP + 26);
    ctx.restore();
  } else {
    ctx.save();
    const exp = `EXP ${String(photo.film).padStart(2, '0')}/${photo.filmMax}${photo.flashOn ? '  ⚡' : ''}`;
    ctx.font = '700 11px Consolas, "Courier New", monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const tw = ctx.measureText(exp).width;
    ctx.fillStyle = 'rgba(8, 10, 14, 0.78)';
    ctx.beginPath();
    ctx.roundRect(CONFIG.logicalWidth - 26 - tw, 128, tw + 16, 18, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(244, 236, 214, 0.95)';
    ctx.fillText(exp, CONFIG.logicalWidth - 18, 137);
    ctx.restore();
  }
  drawPolaroid(ctx, session, time);
  for (const popup of photo.popups) drawPopup(ctx, popup);
  if (photo.edge > 0) {
    ctx.save();
    ctx.strokeStyle = `rgba(255,255,255,${photo.edge / 0.06})`;
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, CONFIG.logicalWidth - 10, CONFIG.logicalHeight - 10);
    ctx.restore();
  }
}
