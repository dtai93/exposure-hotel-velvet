/** Original 92 BPM cool-jazz score in Bb. Notes are booked on the AudioContext clock. */

export const JAZZ_BPM = 92;
const BEAT = 60 / JAZZ_BPM;
const LOOKAHEAD = 0.28;

const CHORDS = [
  [63, 67, 70, 74], [63, 67, 70, 74], [65, 69, 72, 75], [65, 69, 72, 75],
  [62, 65, 69, 72], [62, 65, 69, 72], [62, 67, 70, 74], [58, 62, 65, 69],
  [63, 67, 70, 74], [60, 63, 67, 72], [65, 69, 72, 75], [64, 68, 72, 75],
  [62, 65, 69, 72], [62, 65, 69, 74], [65, 69, 72, 74], [65, 69, 70, 75],
];

const BASS = [
  36, 39, 43, 45, 46, 43, 39, 38,
  41, 45, 48, 51, 50, 48, 45, 43,
  46, 50, 53, 55, 57, 53, 50, 48,
  46, 45, 43, 41, 39, 38, 36, 41,
  36, 43, 51, 50, 48, 46, 45, 43,
  41, 48, 45, 46, 48, 51, 50, 48,
  46, 41, 50, 48, 46, 45, 43, 41,
  41, 44, 45, 48, 51, 50, 49, 48,
];

/** Title-screen counterline, bars 0–7. */
const THEME = [
  [0, 0.66, 70, 0.7], [0, 2, 67, 1.2], [1, 0.66, 72, 0.6], [1, 2, 74, 1.5],
  [2, 0, 75, 0.5], [2, 1, 74, 0.4], [2, 2, 72, 1.3], [3, 1, 69, 0.8], [3, 2.5, 70, 1.2],
  [4, 0.66, 74, 0.8], [4, 2, 72, 0.5], [4, 3, 70, 0.8], [5, 0.66, 67, 1.5],
  [6, 1, 70, 0.6], [6, 2, 74, 1.2], [7, 0.66, 72, 0.5], [7, 2, 70, 1.6],
];

/** Mid-chorus fill, played on odd choruses and on the title variation. */
const FILL = [
  [8, 1, 67, 0.5], [8, 2, 70, 0.7], [8, 3, 72, 0.8],
  [9, 0.66, 74, 1], [9, 2.5, 72, 1],
  [10, 0.66, 69, 0.6], [10, 2, 65, 1.4],
  [11, 1, 67, 0.5], [11, 2, 70, 1.6],
];

/** Turnaround motif. This is the "occasional" muted-trumpet line. */
const MOTIF = [
  [12, 0.66, 74, 0.45], [12, 1.5, 77, 0.5], [12, 2.5, 75, 1],
  [13, 0, 74, 0.4], [13, 1, 72, 0.5], [13, 2, 70, 1.3],
  [14, 0.66, 72, 0.4], [14, 1.5, 74, 0.7], [14, 2.66, 70, 0.8],
  [15, 0, 67, 0.5], [15, 1.5, 65, 0.7], [15, 2.66, 70, 1.1],
];

function midiHz(midi) {
  return 440 * 2 ** ((midi - 69) / 12);
}

function makeNoise(ctx) {
  const length = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let hold = 0;
  for (let i = 0; i < length; i += 1) {
    if (i % 80 === 0) hold = Math.random() * 2 - 1;
    data[i] = (Math.random() * 2 - 1) * 0.65 + hold * 0.35;
  }
  return buffer;
}

function ramp(param, value, seconds, now) {
  param.cancelScheduledValues(now);
  param.setValueAtTime(param.value, now);
  param.linearRampToValueAtTime(value, now + seconds);
}

function env(gain, time, peak, attack, dur) {
  const g = gain.gain;
  g.setValueAtTime(0.0001, time);
  g.exponentialRampToValueAtTime(Math.max(0.0002, peak), time + attack);
  g.exponentialRampToValueAtTime(0.0001, time + dur);
}

function layerGain(ctx, dest, value) {
  const node = ctx.createGain();
  node.gain.value = value;
  node.connect(dest);
  return node;
}

/** Walking upright bass: triangle through a plucked lowpass. */
function playBass(ctx, dest, midi, time, prevHz) {
  const freq = midiHz(midi);
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(Math.max(30, prevHz || freq), time);
  osc.frequency.exponentialRampToValueAtTime(freq, time + 0.035);
  const low = ctx.createBiquadFilter();
  low.type = 'lowpass';
  low.Q.value = 0.8;
  low.frequency.setValueAtTime(240, time);
  low.frequency.exponentialRampToValueAtTime(980, time + 0.03);
  low.frequency.exponentialRampToValueAtTime(200, time + BEAT * 0.9);
  const gain = ctx.createGain();
  env(gain, time, 0.34, 0.012, BEAT * 0.92);
  osc.connect(low);
  low.connect(gain);
  gain.connect(dest);
  osc.start(time);
  osc.stop(time + BEAT);
  return freq;
}

/** Brushed snare: a short bandpass sweep of noise. */
function playBrush(ctx, noise, dest, time, peak, dur) {
  const src = ctx.createBufferSource();
  src.buffer = noise;
  src.playbackRate.value = 0.85 + peak;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 0.7;
  filter.frequency.setValueAtTime(700, time);
  filter.frequency.exponentialRampToValueAtTime(2400, time + dur * 0.45);
  filter.frequency.exponentialRampToValueAtTime(900, time + dur);
  const gain = ctx.createGain();
  env(gain, time, peak, 0.01, dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(dest);
  src.start(time);
  src.stop(time + dur + 0.02);
}

/** Ride: high-passed noise plus a short metallic FM ping. */
function playRide(ctx, noise, dest, time, peak) {
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const high = ctx.createBiquadFilter();
  high.type = 'highpass';
  high.frequency.value = 4800;
  const noiseGain = ctx.createGain();
  env(noiseGain, time, peak * 0.55, 0.004, 0.16);
  src.connect(high);
  high.connect(noiseGain);
  noiseGain.connect(dest);
  src.start(time);
  src.stop(time + 0.2);

  const car = ctx.createOscillator();
  const mod = ctx.createOscillator();
  car.type = 'sine';
  mod.type = 'sine';
  car.frequency.setValueAtTime(3100, time);
  mod.frequency.setValueAtTime(4420, time);
  const modGain = ctx.createGain();
  modGain.gain.setValueAtTime(1800, time);
  modGain.gain.exponentialRampToValueAtTime(20, time + 0.12);
  const gain = ctx.createGain();
  env(gain, time, peak * 0.22, 0.003, 0.28);
  mod.connect(modGain);
  modGain.connect(car.frequency);
  car.connect(gain);
  gain.connect(dest);
  car.start(time);
  mod.start(time);
  car.stop(time + 0.32);
  mod.stop(time + 0.32);
}

/** FM Rhodes: sine carrier, sine modulator at 2:1, slow tremolo. */
function playRhodes(ctx, dest, midis, time, dur, peak) {
  midis.forEach((midi, index) => {
    const freq = midiHz(midi);
    const car = ctx.createOscillator();
    const mod = ctx.createOscillator();
    car.type = 'sine';
    mod.type = 'sine';
    car.frequency.setValueAtTime(freq, time);
    car.detune.value = (index - 1.5) * 5;
    mod.frequency.setValueAtTime(freq * 2, time);
    const modGain = ctx.createGain();
    modGain.gain.setValueAtTime(freq * 1.15, time);
    modGain.gain.exponentialRampToValueAtTime(freq * 0.12, time + 0.35);
    const trem = ctx.createOscillator();
    trem.frequency.value = 4.5;
    const tremGain = ctx.createGain();
    tremGain.gain.value = peak * 0.22;
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(peak, time);
    const gain = ctx.createGain();
    env(gain, time, 1, 0.018, dur);
    mod.connect(modGain);
    modGain.connect(car.frequency);
    trem.connect(tremGain);
    tremGain.connect(amp.gain);
    car.connect(gain);
    gain.connect(amp);
    amp.connect(dest);
    car.start(time);
    mod.start(time);
    trem.start(time);
    const end = time + dur + 0.04;
    car.stop(end);
    mod.stop(end);
    trem.stop(end);
  });
}

/** Muted trumpet: sawtooth into a sweeping bandpass, with vibrato. */
function playTrumpet(ctx, dest, midi, time, dur, peak) {
  const freq = midiHz(midi);
  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(freq, time);
  const vib = ctx.createOscillator();
  vib.frequency.value = 5.4;
  const vibGain = ctx.createGain();
  vibGain.gain.setValueAtTime(0.0001, time);
  vibGain.gain.linearRampToValueAtTime(freq * 0.012, time + 0.12);
  vib.connect(vibGain);
  vibGain.connect(osc.frequency);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 5.5;
  filter.frequency.setValueAtTime(780, time);
  filter.frequency.exponentialRampToValueAtTime(1500, time + 0.07);
  filter.frequency.exponentialRampToValueAtTime(640, time + dur);
  const gain = ctx.createGain();
  env(gain, time, peak, 0.035, dur);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(dest);
  osc.start(time);
  vib.start(time);
  osc.stop(time + dur + 0.04);
  vib.stop(time + dur + 0.04);
}

/** Tense string pad: two detuned saws, lowpassed, slow attack. */
function playPad(ctx, dest, midis, time, dur) {
  midis.slice(0, 3).forEach((midi, index) => {
    const freq = midiHz(midi - 12);
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);
    osc.detune.value = index === 0 ? -8 : 7;
    const low = ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 1400;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(0.045, time + 0.45);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    osc.connect(low);
    low.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + dur + 0.05);
  });
}

/** Alert stab: short brass cluster. */
function playStab(ctx, dest, midis, time) {
  midis.slice(0, 3).forEach((midi) => {
    playTrumpet(ctx, dest, midi, time, 0.18, 0.11);
  });
}

/** Siren-like brass: a slow fifth that leans up and back. */
function playSiren(ctx, dest, root, time, dur) {
  [0, 7].forEach((semi, index) => {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    const base = midiHz(root + semi);
    osc.frequency.setValueAtTime(base * 0.97, time);
    osc.frequency.linearRampToValueAtTime(base * 1.04, time + dur * 0.55);
    osc.frequency.linearRampToValueAtTime(base * 0.98, time + dur);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 900 + index * 280;
    filter.Q.value = 3.2;
    const gain = ctx.createGain();
    env(gain, time, 0.05, 0.08, dur);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + dur + 0.04);
  });
}

function playKick(ctx, dest, time) {
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(142, time);
  osc.frequency.exponentialRampToValueAtTime(46, time + 0.11);
  const gain = ctx.createGain();
  env(gain, time, 0.46, 0.005, 0.26);
  osc.connect(gain);
  gain.connect(dest);
  osc.start(time);
  osc.stop(time + 0.28);
}

function playClap(ctx, noise, dest, time) {
  playBrush(ctx, noise, dest, time, 0.28, 0.09);
  playBrush(ctx, noise, dest, time + 0.012, 0.16, 0.07);
}

function playHat(ctx, noise, dest, time, open) {
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const high = ctx.createBiquadFilter();
  high.type = 'highpass';
  high.frequency.value = 7000;
  const gain = ctx.createGain();
  env(gain, time, open ? 0.14 : 0.07, 0.003, open ? 0.16 : 0.04);
  src.connect(high);
  high.connect(gain);
  gain.connect(dest);
  src.start(time);
  src.stop(time + 0.2);
}

/** Detuned "aah" chorus for the rooftop karaoke bars. */
function playChoir(ctx, dest, midis, time, dur) {
  const formants = [700, 1150, 2400];
  midis.slice(0, 3).forEach((midi, index) => {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(midiHz(midi), time);
    osc.detune.value = (index - 1) * 9;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = formants[index];
    filter.Q.value = 4.5;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(0.07, time + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + dur + 0.05);
  });
}

function hornLine(list, beatIndex, time, ctx, dest, chorus, variation) {
  const bar = Math.floor(beatIndex / 4) % 16;
  const beatInBar = beatIndex % 4;
  for (const [atBar, start, midi, dur] of list) {
    if (atBar !== bar) continue;
    if (variation !== 'title' && atBar < 12 && chorus % 2 === 0) continue;
    if (Math.floor(start) !== beatInBar) continue;
    playTrumpet(ctx, dest, midi, time + (start - beatInBar) * BEAT, Math.max(0.12, dur * BEAT), variation === 'title' ? 0.09 : 0.07);
  }
}

/** Adaptive Hotel Velvet score. UNSEEN, SUSPICIOUS, ALERT, rooftop and title. */
export function createJazzMusic(ctx, musicBus) {
  const noise = makeNoise(ctx);
  const bed = layerGain(ctx, musicBus, 1);
  const ride = layerGain(ctx, musicBus, 0.7);
  const pad = layerGain(ctx, musicBus, 0);
  const alert = layerGain(ctx, musicBus, 0);
  const house = layerGain(ctx, musicBus, 0);
  const choir = layerGain(ctx, musicBus, 0);
  const motif = layerGain(ctx, musicBus, 0.8);
  const state = {
    mood: 'UNSEEN',
    variation: 'floor',
    choir: false,
    running: false,
    cursor: 0,
    cursorTime: 0,
    prevBass: midiHz(48),
    timer: 0,
    faults: 0,
  };

  function shape() {
    const now = ctx.currentTime;
    const sus = state.mood !== 'UNSEEN';
    const hot = state.mood === 'ALERT';
    const roof = state.variation === 'rooftop';
    const title = state.variation === 'title';
    ramp(pad.gain, sus ? 0.85 : 0, 0.45, now);
    ramp(alert.gain, hot ? 0.9 : 0, 0.2, now);
    ramp(house.gain, roof ? 0.85 : 0, 0.5, now);
    ramp(ride.gain, hot ? 0.4 : sus ? 0.95 : 0.62, 0.3, now);
    ramp(bed.gain, title ? 0.72 : roof ? 0.88 : 1, 0.4, now);
    ramp(motif.gain, hot ? 0.28 : title ? 0.95 : 0.7, 0.35, now);
    ramp(choir.gain, state.choir ? 0.9 : 0, 0.35, now);
  }

  function schedule(beatIndex, time) {
    const bar = Math.floor(beatIndex / 4) % 16;
    const beatInBar = beatIndex % 4;
    const chorus = Math.floor(beatIndex / 64);
    const chord = CHORDS[bar];
    const swing = time + BEAT * 0.66;
    state.prevBass = playBass(ctx, bed, BASS[beatIndex % 64], time, state.prevBass);
    playBrush(ctx, noise, bed, time, beatInBar % 2 === 1 ? 0.2 : 0.08, 0.14);
    playRide(ctx, noise, ride, time, beatInBar === 0 ? 0.5 : 0.28);
    if (state.mood !== 'UNSEEN') {
      playRide(ctx, noise, ride, swing, 0.24);
      playBrush(ctx, noise, ride, swing, 0.1, 0.08);
    }
    if (beatInBar === 0) playRhodes(ctx, bed, chord, time, BEAT * 3.1, 0.05);
    if (beatInBar === 2) playRhodes(ctx, bed, chord.map((n) => n + 12), swing, BEAT * 0.8, 0.035);
    if (state.mood !== 'UNSEEN' && beatInBar === 0) playPad(ctx, pad, chord, time, BEAT * 4.1);
    if (state.mood === 'ALERT') {
      playBrush(ctx, noise, alert, time + BEAT * 0.5, beatInBar % 2 === 1 ? 0.32 : 0.16, 0.07);
      if (beatInBar === 1 || beatInBar === 3) playStab(ctx, alert, chord, time);
      if (beatInBar === 0) playSiren(ctx, alert, chord[0] - 12, time, BEAT * 3.6);
    }
    if (state.variation === 'rooftop') {
      playKick(ctx, house, time);
      if (beatInBar === 1 || beatInBar === 3) playClap(ctx, noise, house, time);
      playHat(ctx, noise, house, time, false);
      playHat(ctx, noise, house, time + BEAT * 0.5, beatInBar === 1);
    }
    if (state.variation === 'title') hornLine(THEME, beatIndex, time, ctx, motif, chorus, state.variation);
    hornLine(FILL, beatIndex, time, ctx, motif, chorus, state.variation);
    hornLine(MOTIF, beatIndex, time, ctx, motif, chorus, state.variation);
    if (state.choir && beatInBar === 0) playChoir(ctx, choir, chord, time, BEAT * 3.8);
  }

  function pump() {
    if (!state.running || ctx.state !== 'running') return;
    const horizon = ctx.currentTime + LOOKAHEAD;
    if (state.cursorTime < ctx.currentTime + 0.02) {
      const skip = Math.ceil((ctx.currentTime + 0.06 - state.cursorTime) / BEAT);
      state.cursor += skip;
      state.cursorTime += skip * BEAT;
    }
    let guard = 0;
    while (state.cursorTime < horizon && guard < 4) {
      try { schedule(state.cursor, state.cursorTime); } catch { state.faults += 1; }
      state.cursor += 1;
      state.cursorTime += BEAT;
      guard += 1;
    }
  }

  return {
    start() {
      if (state.running) return;
      state.running = true;
      state.cursorTime = ctx.currentTime + 0.08;
      shape();
      pump();
      state.timer = setInterval(pump, 100);
    },
    stop() {
      state.running = false;
      if (state.timer) clearInterval(state.timer);
      state.timer = 0;
    },
    pump,
    setMood(mood) {
      if (mood !== 'UNSEEN' && mood !== 'SUSPICIOUS' && mood !== 'ALERT') return;
      if (state.mood === mood) return;
      state.mood = mood;
      shape();
    },
    setVariation(variation) {
      const next = variation === 'rooftop' || variation === 'title' ? variation : 'floor';
      if (state.variation === next) return;
      state.variation = next;
      shape();
    },
    setChoir(on) {
      const next = !!on;
      if (state.choir === next) return;
      state.choir = next;
      shape();
    },
    get mood() { return state.mood; },
    get variation() { return state.variation; },
    get faults() { return state.faults; },
  };
}
