/** Synthesised Hotel Velvet effects. No samples, no network. */

import { cellAt } from '../world/tile-grid.js';
import { saveProgress } from '../core/save-progress.js';
import { createJazzMusic } from './jazz-music.js';

function clamp01(value, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.max(0, Math.min(1, number));
}

function makeNoise(ctx, seconds) {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function env(gain, time, peak, attack, dur) {
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), time + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(attack + 0.01, dur));
}

/** One-shot output that disconnects itself so the graph stays small. */
function place(ctx, bus, time, pan, peak, life) {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(Math.max(0.0002, peak), time);
  const panner = ctx.createStereoPanner();
  panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan || 0)), time);
  gain.connect(panner);
  panner.connect(bus);
  const wait = Math.max(40, (life + 0.08) * 1000);
  setTimeout(() => {
    try { gain.disconnect(); panner.disconnect(); } catch { /* already stopped */ }
  }, wait);
  return gain;
}

function tone(ctx, dest, type, freq, time, dur, peak) {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(30, freq), time);
  const gain = ctx.createGain();
  env(gain, time, peak, Math.min(0.012, dur * 0.3), dur);
  osc.connect(gain);
  gain.connect(dest);
  osc.start(time);
  osc.stop(time + dur + 0.03);
  return osc;
}

function noiseHit(ctx, noise, dest, time, dur, freq, type, q, peak) {
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.setValueAtTime(Math.max(40, freq), time);
  filter.Q.value = q;
  const gain = ctx.createGain();
  env(gain, time, peak, 0.004, dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(dest);
  src.start(time);
  src.stop(time + dur + 0.02);
}

function floorOf(world, x, y) {
  const cell = cellAt(world.tiles, Math.floor(x), Math.floor(y));
  if (!cell) return world.defaultFloor || 'c';
  if (cell.kind === 'water' || cell.floor === '~') return '~';
  return cell.floor || world.defaultFloor || 'c';
}

function hear(fromX, fromY, listenX, listenY) {
  const dx = fromX - listenX;
  const dy = fromY - listenY;
  const dist = Math.hypot(dx, dy);
  if (dist > 18) return null;
  return {
    dist,
    pan: Math.max(-0.9, Math.min(0.9, dx / 11)),
    gain: 1 / (1 + dist * 0.48),
  };
}

/** Every SPEC 9 effect, scheduled on the audio clock. */
export function createSoundEffects(ctx, bus) {
  const noise = makeNoise(ctx, 2);
  const now = () => ctx.currentTime + 0.005;

  const bed = (freq, q, type) => {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    filter.Q.value = q;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    src.start();
    return gain;
  };
  const dishwasherBed = bed(280, 0.7, 'lowpass');
  const fountainBed = bed(1400, 0.6, 'bandpass');
  const crowdBed = bed(900, 0.5, 'bandpass');
  const alarmBed = bed(1800, 4, 'bandpass');

  function setBed(node, on, level) {
    const next = on ? level : 0;
    if (node._held === next) return;
    node._held = next;
    const time = ctx.currentTime;
    node.gain.cancelScheduledValues(time);
    node.gain.setValueAtTime(node.gain.value, time);
    node.gain.setTargetAtTime(next, time, 0.12);
  }

  function footstep(floor, opts = {}) {
    const time = opts.time || now();
    const dest = place(ctx, bus, time, opts.pan || 0, opts.gain ?? 0.4, 0.28);
    if (floor === ':') {
      tone(ctx, dest, 'sine', 2100, time, 0.035, 0.7);
      noiseHit(ctx, noise, dest, time, 0.025, 5000, 'highpass', 0.7, 0.35);
    } else if (floor === ',') {
      tone(ctx, dest, 'sine', 78, time, 0.12, 0.9);
      noiseHit(ctx, noise, dest, time, 0.06, 240, 'lowpass', 0.6, 0.25);
    } else if (floor === '_') {
      tone(ctx, dest, 'triangle', 210, time, 0.07, 0.7);
      noiseHit(ctx, noise, dest, time, 0.04, 800, 'bandpass', 1.2, 0.4);
    } else if (floor === 't') {
      tone(ctx, dest, 'square', 2600, time, 0.02, 0.45);
      noiseHit(ctx, noise, dest, time, 0.02, 6000, 'highpass', 0.5, 0.3);
    } else if (floor === '=') {
      tone(ctx, dest, 'square', 540, time, 0.12, 0.35);
      tone(ctx, dest, 'sine', 1320, time, 0.18, 0.25);
      noiseHit(ctx, noise, dest, time, 0.1, 1800, 'bandpass', 3, 0.3);
    } else if (floor === '~') {
      noiseHit(ctx, noise, dest, time, 0.22, 700, 'bandpass', 0.6, 0.8);
      tone(ctx, dest, 'sine', 180, time, 0.16, 0.4);
    } else {
      noiseHit(ctx, noise, dest, time, 0.09, 900, 'bandpass', 0.5, 0.55);
      tone(ctx, dest, 'triangle', 120, time, 0.08, 0.3);
    }
  }

  function shutter() {
    const time = now();
    const dest = place(ctx, bus, time, 0, 0.55, 0.4);
    noiseHit(ctx, noise, dest, time, 0.012, 3200, 'highpass', 0.8, 0.7);
    noiseHit(ctx, noise, dest, time + 0.055, 0.016, 2400, 'bandpass', 1.4, 0.8);
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.8;
    filter.frequency.setValueAtTime(1600, time + 0.07);
    filter.frequency.exponentialRampToValueAtTime(280, time + 0.32);
    const gain = ctx.createGain();
    env(gain, time + 0.07, 0.35, 0.02, 0.24);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(time + 0.07);
    src.stop(time + 0.36);
  }

  function flash() {
    const time = now();
    const dest = place(ctx, bus, time, 0, 0.4, 0.45);
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1600, time);
    osc.frequency.exponentialRampToValueAtTime(4600, time + 0.16);
    const gain = ctx.createGain();
    env(gain, time, 0.35, 0.02, 0.18);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + 0.2);
    noiseHit(ctx, noise, dest, time + 0.16, 0.05, 1800, 'highpass', 0.6, 0.7);
    tone(ctx, dest, 'sine', 140, time + 0.16, 0.08, 0.5);
  }

  function film() {
    const time = now();
    const dest = place(ctx, bus, time, 0.1, 0.35, 0.25);
    noiseHit(ctx, noise, dest, time, 0.08, 500, 'bandpass', 1, 0.45);
    tone(ctx, dest, 'square', 180, time + 0.07, 0.03, 0.3);
  }

  function coin() {
    const time = now();
    const dest = place(ctx, bus, time, 0.15, 0.45, 0.6);
    tone(ctx, dest, 'sine', 3100, time, 0.09, 0.4);
    tone(ctx, dest, 'triangle', 1860, time, 0.14, 0.28);
    for (let i = 0; i < 5; i += 1) {
      tone(ctx, dest, 'sine', 2200 - i * 180, time + 0.12 + i * 0.05, 0.03, 0.18 - i * 0.02);
    }
  }

  function huh() {
    const time = now();
    const dest = place(ctx, bus, time, 0, 0.4, 0.25);
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, time);
    osc.frequency.exponentialRampToValueAtTime(140, time + 0.14);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 900;
    filter.Q.value = 5;
    const gain = ctx.createGain();
    env(gain, time, 0.45, 0.015, 0.16);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + 0.18);
  }

  function alertSting() {
    const time = now();
    const dest = place(ctx, bus, time, 0, 0.5, 0.55);
    [466, 494].forEach((freq) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, time);
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1400;
      filter.Q.value = 3;
      const gain = ctx.createGain();
      env(gain, time, 0.35, 0.01, 0.42);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      osc.start(time);
      osc.stop(time + 0.46);
    });
  }

  function radio() {
    const time = now();
    const dest = place(ctx, bus, time, 0.2, 0.4, 0.4);
    noiseHit(ctx, noise, dest, time, 0.06, 2000, 'bandpass', 0.7, 0.5);
    tone(ctx, dest, 'square', 880, time + 0.08, 0.06, 0.25);
    tone(ctx, dest, 'square', 660, time + 0.16, 0.07, 0.25);
  }

  function door() {
    const time = now();
    const dest = place(ctx, bus, time, 0, 0.4, 0.4);
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, time);
    osc.frequency.exponentialRampToValueAtTime(70, time + 0.22);
    const gain = ctx.createGain();
    env(gain, time, 0.4, 0.02, 0.24);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + 0.26);
    noiseHit(ctx, noise, dest, time + 0.18, 0.03, 1400, 'highpass', 0.8, 0.35);
  }

  function keycard() {
    const time = now();
    const dest = place(ctx, bus, time, 0, 0.3, 0.25);
    tone(ctx, dest, 'sine', 1320, time, 0.06, 0.4);
    tone(ctx, dest, 'sine', 1760, time + 0.08, 0.08, 0.35);
  }

  function wardrobe() {
    const time = now();
    const dest = place(ctx, bus, time, 0, 0.4, 0.5);
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(240, time);
    osc.frequency.exponentialRampToValueAtTime(90, time + 0.35);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 500;
    filter.Q.value = 2;
    const gain = ctx.createGain();
    env(gain, time, 0.3, 0.03, 0.38);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + 0.4);
  }

  function curtain() {
    const time = now();
    const dest = place(ctx, bus, time, 0.1, 0.35, 0.35);
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.6;
    filter.frequency.setValueAtTime(600, time);
    filter.frequency.exponentialRampToValueAtTime(2200, time + 0.18);
    const gain = ctx.createGain();
    env(gain, time, 0.45, 0.03, 0.26);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(time);
    src.stop(time + 0.3);
  }

  function rustle() {
    const time = now();
    const dest = place(ctx, bus, time, 0, 0.3, 0.25);
    noiseHit(ctx, noise, dest, time, 0.12, 2800, 'bandpass', 0.7, 0.4);
    noiseHit(ctx, noise, dest, time + 0.06, 0.1, 3600, 'highpass', 0.5, 0.25);
  }

  function piano(midi, opts = {}) {
    const time = opts.time || now();
    const freq = 440 * 2 ** ((midi - 69) / 12);
    const dest = place(ctx, bus, time, opts.pan || 0, opts.gain ?? 0.12, 1.2);
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(0.8, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.9);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + 0.95);
    noiseHit(ctx, noise, dest, time, 0.02, freq * 2, 'bandpass', 2, 0.15);
  }

  function splash() {
    const time = now();
    const dest = place(ctx, bus, time, 0, 0.5, 0.4);
    noiseHit(ctx, noise, dest, time, 0.24, 600, 'lowpass', 0.5, 0.7);
    noiseHit(ctx, noise, dest, time + 0.04, 0.12, 1800, 'bandpass', 0.6, 0.35);
  }

  function polaroid() {
    const time = now();
    const dest = place(ctx, bus, time, 0.2, 0.35, 0.4);
    noiseHit(ctx, noise, dest, time, 0.2, 420, 'bandpass', 0.8, 0.4);
    tone(ctx, dest, 'triangle', 220, time + 0.16, 0.05, 0.3);
  }

  function ui() {
    tone(ctx, place(ctx, bus, now(), 0, 0.22, 0.08), 'sine', 1800, now(), 0.03, 0.6);
  }

  function typewriter() {
    const time = now();
    for (let i = 0; i < 5; i += 1) {
      const at = time + i * 0.042;
      const dest = place(ctx, bus, at, (i % 2) ? 0.08 : -0.08, 0.22, 0.06);
      noiseHit(ctx, noise, dest, at, 0.012, 2800 + i * 90, 'highpass', 0.7, 0.55);
    }
  }

  function stamp() {
    const time = now();
    const dest = place(ctx, bus, time, 0, 0.6, 0.4);
    tone(ctx, dest, 'sine', 82, time, 0.18, 0.9);
    noiseHit(ctx, noise, dest, time, 0.08, 400, 'lowpass', 0.5, 0.4);
  }

  function heartbeat() {
    const time = now();
    const dest = place(ctx, bus, time, 0, 0.5, 0.5);
    tone(ctx, dest, 'sine', 58, time, 0.1, 0.9);
    tone(ctx, dest, 'sine', 48, time + 0.16, 0.14, 0.7);
  }

  function tick() {
    tone(ctx, place(ctx, bus, now(), 0, 0.12, 0.05), 'sine', 2400, now(), 0.02, 0.5);
  }

  function alarm() {
    const time = now();
    const dest = place(ctx, bus, time, 0, 0.35, 1.3);
    [1568, 2093].forEach((freq, index) => {
      const osc = ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.value = freq;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, time);
      for (let i = 0; i < 6; i += 1) {
        const at = time + i * 0.18;
        gain.gain.exponentialRampToValueAtTime(index ? 0.12 : 0.2, at + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.14);
      }
      osc.connect(gain);
      gain.connect(dest);
      osc.start(time);
      osc.stop(time + 1.15);
    });
  }

  return {
    footstep, shutter, flash, film, coin, huh, alertSting, radio, door, keycard,
    wardrobe, curtain, rustle, piano, splash, polaroid, ui, typewriter, stamp,
    heartbeat, tick, alarm,
    setDishwasher(on) { setBed(dishwasherBed, on, 0.05); },
    setFountain(on) { setBed(fountainBed, on, 0.04); },
    setCrowd(on) { setBed(crowdBed, on, 0.035); },
    setAlarm(on) {
      const next = !!on;
      if (alarmBed._live === next) return;
      alarmBed._live = next;
      if (alarmBed._timer) {
        clearInterval(alarmBed._timer);
        alarmBed._timer = 0;
      }
      setBed(alarmBed, next, 0.05);
      if (!next) return;
      alarm();
      alarmBed._timer = setInterval(() => { try { alarm(); } catch { /* bell missed a beat */ } }, 1400);
    },
  };
}

const PIANO_LINE = [70, 74, 77, 75, 72, 67, 70, 65, 69, 72];

function readMix(save) {
  const settings = save?.settings || {};
  const master = clamp01(settings.master ?? settings.volume, 0.8);
  const music = clamp01(settings.music, 0.72);
  const sfx = clamp01(settings.sfx, 0.9);
  return {
    master: settings.muted ? 0 : master,
    music,
    sfx,
    muted: !!settings.muted,
  };
}

function slotOf(map, obj) {
  let row = map.get(obj);
  if (!row) {
    row = { fresh: true };
    map.set(obj, row);
  }
  return row;
}

function maskerLive(masker, simTime) {
  if (masker.constant || !masker.off) return true;
  const span = (masker.on || 0) + (masker.off || 0);
  if (span <= 0) return true;
  return (simTime % span) < (masker.on || 0);
}

function openMaskers(world, simTime) {
  const open = { piano: null, dishwasher: false, fountain: false, karaoke: false };
  for (const masker of world?.maskers || []) {
    if (!maskerLive(masker, simTime)) continue;
    if (masker.kind === 'piano') open.piano = masker;
    if (masker.kind === 'dishwasher') open.dishwasher = true;
    if (masker.kind === 'fountain') open.fountain = true;
    if (masker.kind === 'karaoke') open.karaoke = true;
  }
  return open;
}

function countOpenDoors(world) {
  let count = 0;
  for (const row of world?.tiles || []) {
    for (const cell of row) if (cell.unlocked) count += 1;
  }
  return count;
}

/** Master, music and SFX volumes, M to mute, silent until the first gesture. */
export function createHotelAudio(save, scene = {}) {
  const heard = new WeakMap();
  let ctx = null;
  let music = null;
  let fx = null;
  let master = null;
  let musicGain = null;
  let sfxGain = null;
  let mixTimer = 0;
  let mixKey = '';
  let pianoAt = 0;
  let pianoStep = 0;
  let lastMood = 'UNSEEN';
  let tickAt = 0;
  const screen = scene.screen || '';

  function applyMix() {
    if (!ctx || !master) return;
    const mix = readMix(save);
    const key = `${mix.master}|${mix.music}|${mix.sfx}`;
    if (key !== mixKey) {
      mixKey = key;
      const time = ctx.currentTime;
      master.gain.setTargetAtTime(mix.master, time, 0.03);
      musicGain.gain.setTargetAtTime(mix.music, time, 0.03);
      sfxGain.gain.setTargetAtTime(mix.sfx, time, 0.03);
    }
    if (!music) return;
    if (mix.master > 0.001 && mix.music > 0.001) music.start();
    else music.stop();
  }

  function boot() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx({ latencyHint: 'interactive' });
    master = ctx.createGain();
    musicGain = ctx.createGain();
    sfxGain = ctx.createGain();
    const glue = ctx.createDynamicsCompressor();
    glue.threshold.value = -16;
    glue.knee.value = 18;
    glue.ratio.value = 2.2;
    glue.attack.value = 0.01;
    glue.release.value = 0.2;
    musicGain.connect(master);
    sfxGain.connect(master);
    master.connect(glue);
    glue.connect(ctx.destination);
    music = createJazzMusic(ctx, musicGain);
    fx = createSoundEffects(ctx, sfxGain);
    applyMix();
    ctx.resume().catch(() => {});
    mixTimer = setInterval(() => { try { applyMix(); } catch { /* keep the last mix */ } }, 250);
  }

  function toggleMute() {
    if (!save.settings) save.settings = {};
    save.settings.muted = !save.settings.muted;
    saveProgress(save);
    mixKey = '';
    applyMix();
    if (fx && !save.settings.muted) fx.ui();
  }

  function cue(name, ...args) {
    if (!fx || typeof fx[name] !== 'function') return;
    try { fx[name](...args); } catch { /* a bad voice stays quiet */ }
  }

  function steps(actor, stride, gain, pan, world) {
    const row = slotOf(heard, actor);
    if (!Number.isFinite(row.x) || !Number.isFinite(row.y)) {
      row.x = actor.x;
      row.y = actor.y;
      row.carry = 0;
      return;
    }
    if (!Number.isFinite(row.carry)) row.carry = 0;
    const moved = Math.hypot(actor.x - row.x, actor.y - row.y);
    if (actor.moving && !actor.hidden && moved < 1.5) {
      row.carry += moved;
      if (row.carry >= stride) {
        row.carry = 0;
        row.foot = (row.foot || 0) + 1;
        const floor = floorOf(world, actor.x, actor.y);
        const side = row.foot % 2 ? 0.15 : -0.15;
        cue('footstep', floor, { pan: pan == null ? side : pan, gain });
      }
    } else row.carry = 0;
    row.x = actor.x;
    row.y = actor.y;
  }

  function follow(session, world, input, simTime) {
    try {
    const ruby = session?.ruby;
    if (!ruby) return;
    const row = slotOf(heard, ruby);
    const doors = countOpenDoors(world);
    if (row.fresh) {
      row.fresh = false;
      row.hidden = ruby.hidden;
      row.card = ruby.hasKeycard;
      row.doors = doors;
      row.left = !!input?.mouse?.left;
      row.busted = !!session.busted;
      row.miss = (session.nearMiss || 0) > 0;
      row.x = ruby.x;
      row.y = ruby.y;
    }
    const stride = ruby.stance === 'sprint' ? 1.2 : ruby.stance === 'sneak' ? 0.9 : 1.16;
    const loud = ruby.stance === 'sprint' ? 0.55 : ruby.stance === 'sneak' ? 0.16 : 0.34;
    steps(ruby, stride, loud, null, world);

    if (ruby.hidden !== row.hidden) {
      const kind = (ruby.hideSpot || row.spot)?.char;
      if (kind === 'u') cue('curtain');
      else if (kind === 'p') cue('rustle');
      else if (kind === 'l') cue('door');
      else cue('wardrobe');
    }
    row.hidden = ruby.hidden;
    row.spot = ruby.hideSpot || row.spot;
    if (ruby.hasKeycard && !row.card) cue('keycard');
    row.card = ruby.hasKeycard;
    if (doors > row.doors) { cue('keycard'); cue('door'); }
    row.doors = doors;

    const down = !!input?.mouse?.left;
    if (down && !row.left && ruby.aiming) { cue('shutter'); cue('film'); }
    row.left = down;
    if (input?.pressed?.('KeyQ')) cue('coin');
    if (input?.pressed?.('KeyF')) cue('flash');
    if (input?.pressed?.('Digit1') || input?.pressed?.('Digit2') || input?.pressed?.('Digit3') || input?.pressed?.('Escape')) cue('ui');

    let mood = 'UNSEEN';
    if ((session.alertLevel || 0) >= 2) mood = 'ALERT';
    else if ((session.alertLevel || 0) >= 1) mood = 'SUSPICIOUS';
    if (music) {
      music.setMood(mood);
      music.setVariation(screen === 'title' ? 'title' : world.id === 4 ? 'rooftop' : 'floor');
    }
    if (mood === 'ALERT' && lastMood !== 'ALERT') cue('alertSting');
    lastMood = mood;
    if ((session.nearMiss || 0) > 0 && !row.miss) cue('heartbeat');
    row.miss = (session.nearMiss || 0) > 0;
    if (session.busted && !row.busted) { cue('stamp'); cue('alertSting'); }
    row.busted = !!session.busted;

    for (const actor of session.cast || []) {
      const ear = slotOf(heard, actor);
      if (ear.fresh) {
        ear.fresh = false;
        ear.state = actor.state;
        ear.radio = actor.radio || 0;
        ear.bucket = actor.gaugeBucket || 0;
        ear.bark = actor.bark || '';
        ear.wet = !!actor.inWater;
        ear.x = actor.x;
        ear.y = actor.y;
        continue;
      }
      if (actor.role === 'guard' && actor.moving) {
        const space = hear(actor.x, actor.y, ruby.x, ruby.y);
        if (space && space.gain > 0.05) {
          steps(actor, 0.7, space.gain * 0.42, space.pan, world);
        } else {
          const quiet = slotOf(heard, actor);
          quiet.x = actor.x;
          quiet.y = actor.y;
        }
      } else if (actor.role === 'guard') {
        const quiet = slotOf(heard, actor);
        quiet.x = actor.x;
        quiet.y = actor.y;
        quiet.carry = 0;
      }
      if (actor.state === 'SUSPICIOUS' && ear.state !== 'SUSPICIOUS') cue('huh');
      if ((actor.radio || 0) > 0.55 && (ear.radio || 0) <= 0.2) cue('radio');
      if ((actor.gaugeBucket || 0) > (ear.bucket || 0) && actor.wasInCone && ctx && ctx.currentTime >= tickAt) {
        cue('tick');
        tickAt = ctx.currentTime + 0.09;
      }
      if (actor.bark && actor.bark !== ear.bark) cue('typewriter');
      if (actor.inWater && !ear.wet) cue('splash');
      ear.state = actor.state;
      ear.radio = actor.radio || 0;
      ear.bucket = actor.gaugeBucket || 0;
      ear.bark = actor.bark || '';
      ear.wet = !!actor.inWater;
    }

    const beds = openMaskers(world, simTime || 0);
    cue('setDishwasher', beds.dishwasher);
    cue('setFountain', beds.fountain);
    cue('setCrowd', beds.karaoke);
    if (music) music.setChoir(beds.karaoke);
    cue('setAlarm', !!session.alarmOn);
    if (beds.piano && ctx && ctx.state === 'running') {
      if (pianoAt < ctx.currentTime) pianoAt = ctx.currentTime + 0.04;
      if (ctx.currentTime + 0.2 >= pianoAt) {
        const pan = ((beds.piano.col || 20) - 20) / 18;
        cue('piano', PIANO_LINE[pianoStep % PIANO_LINE.length], { pan, gain: 0.06, time: pianoAt });
        pianoStep += 1;
        pianoAt += 0.58;
      }
    }
    const queue = session.sfxQueue;
    if (Array.isArray(queue)) {
      for (const name of queue) cue(name);
      queue.length = 0;
    }
    } catch { /* audio never stops the sim */ }
  }

  const onKey = (event) => {
    if (event.repeat) return;
    if (event.code === 'KeyM') toggleMute();
    try { boot(); } catch { /* this browser has no audio */ }
  };
  const onGesture = () => { try { boot(); } catch { /* this browser has no audio */ } };
  window.addEventListener('keydown', onKey);
  window.addEventListener('pointerdown', onGesture);
  window.addEventListener('touchstart', onGesture, { passive: true });

  return {
    follow,
    unlock() { try { boot(); } catch { /* unavailable */ } },
    toggleMute,
    setMood(mood) { if (music) music.setMood(mood); },
    setVariation(name) { if (music) music.setVariation(name); },
    get music() { return music; },
    get sfx() { return fx; },
    get running() { return !!ctx && ctx.state === 'running'; },
    stop() {
      if (music) music.stop();
      if (mixTimer) clearInterval(mixTimer);
    },
  };
}
