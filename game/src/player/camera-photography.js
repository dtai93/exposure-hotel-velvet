/** Betsy: aim cone, zoom, shutter, flash, film and the polaroid that comes out. */
import { CONFIG } from '../config.js';
import { emitFlashBurst, emitShutter } from '../ai/hearing-and-noise.js';
import { updateCameraCone } from '../ai/vision-cone.js';
import { worldToScreen } from '../render/follow-camera.js';
import { setFlashLamp } from '../render/lighting-compositor.js';
import { refreshPreview, starText } from './photo-scoring.js';
import { acceptShot, say } from '../story/targets-and-moments.js';
import { cropPrint, jpegOf, printId, rememberPrint } from './photo-film.js';

const STAR_LINE = [
  '',
  "That's mostly elbow.",
  'Blurry. Like Bigfoot.',
  'Usable. Lawyer-acceptable.',
  'Crisp! Frame it.',
  'FIVE STARS. Pulitzer. Pulitzer!',
];

export function createPhotography() {
  return {
    raise: 0,
    flashOn: false,
    flashCooldown: 0,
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
    x: ruby.x,
    y: ruby.y,
    flash: !!photo.flashOn,
    levelId: session.levelId,
  };
  photo.shots.push(shot);
  photo.show = shot;
  photo.film -= 1;
  photo.edge = 0.06;
  photo.zoomKick = 0.1;
  session.stats.photos = (session.stats.photos || 0) + 1;
  emitShutter(session, ruby.x, ruby.y);
  if (photo.flashOn) {
    const t = session.lens?.t || 0;
    const coneDeg = CONFIG.camera.coneDegWide + (CONFIG.camera.coneDegTight - CONFIG.camera.coneDegWide) * t;
    const range = CONFIG.camera.rangeTilesWide
      + (CONFIG.camera.rangeTilesTight - CONFIG.camera.rangeTilesWide) * t;
    const dazzled = emitFlashBurst(session, world, ruby.x, ruby.y, {
      angle: ruby.facing || 0,
      halfRad: (coneDeg * Math.PI) / 360,
      range,
    });
    photo.flashCooldown = CONFIG.camera.flashCooldownSeconds;
    photo.flashOn = false;
    if (dazzled.length) queuePopup(photo, `FLASH GAMBIT ✦ ${dazzled.join(', ')} dazzled`, '#fff3b0');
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
  if (photo.flashCooldown > 0) photo.flashCooldown = Math.max(0, photo.flashCooldown - dt);
  if (input.pressed('KeyF') && photo.flashCooldown <= 0) photo.flashOn = !photo.flashOn;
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
  const sw = 168;
  const sh = 126;
  const aim = pending.aim || photo.aim;
  const sx = Math.max(sw / 2, Math.min(CONFIG.logicalWidth - sw / 2, aim.x));
  const sy = Math.max(CONFIG.hudTop + sh / 2, Math.min(CONFIG.hudTop + CONFIG.rows * CONFIG.tileSize - sh / 2, aim.y));
  const frame = cropPrint(canvas, sx, sy, sw, sh, !!shot.flash);
  shot.thumb = frame;
  shot.image = frame;
  shot.evidenceId = shot.qualified?.[0]?.subject?.evidenceId || (shot.gag ? 'gag' : '');
  if (shot.evidenceId || shot.gag) {
    try {
      shot.jpeg = jpegOf(frame);
      rememberPrint({
        id: printId({ levelId: session.levelId, evidenceId: shot.evidenceId || shot.label }),
        gag: !!shot.gag,
        jpeg: shot.jpeg,
      });
    } catch {
      /* storage full or blocked */
    }
  }
  for (const hit of shot.qualified || []) {
    const item = session.story?.evidence?.find((entry) => entry.id === hit.subject.evidenceId);
    if (item?.got) item.thumb = frame;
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

/** Developing polaroid and the shutter edge. The viewfinder lives in the HUD. */
export function drawPhotoChrome(ctx, session, time) {
  const photo = session?.photo;
  if (!photo) return;
  drawPolaroid(ctx, session, time);
  if (photo.edge > 0) {
    ctx.save();
    ctx.strokeStyle = `rgba(255,255,255,${Math.min(1, photo.edge / 0.06)})`;
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, CONFIG.logicalWidth - 10, CONFIG.logicalHeight - 10);
    ctx.restore();
  }
}
