import { CONFIG } from './config.js';
import { startGameLoop } from './core/game-loop.js';
import { createInputControls } from './core/input-controls.js';
import { createSeededRandom } from './core/seeded-random.js';
import { createSceneManager } from './core/scene-manager.js';
import { loadProgress, saveProgress } from './core/save-progress.js';
import { getLevel } from './levels/level-index.js';
import { createDebugRenderer } from './render/renderer.js';
import { loadLevel } from './world/level-loader.js';
import { runSmokeDrill } from './core/smoke-drill.js';
import { presentReviewVoices } from './story/earpiece-tofu.js';
import { evidenceComplete, touchExit } from './story/targets-and-moments.js';
import { createPlaySession, fastForwardReview, restartPlaySession, updatePlaySession } from './world/play-session.js';
import { createHotelAudio } from './audio/sound-effects.js';
import { createTitleScreen } from './ui/screen-title.js';
import { createLevelSelect } from './ui/screen-level-select.js';
import { createCutsceneScreen } from './ui/screen-cutscene.js';
import { createPauseScreen } from './ui/screen-pause.js';

const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);

function fitCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const scale = Math.min(window.innerWidth / CONFIG.logicalWidth, window.innerHeight / CONFIG.logicalHeight);
  const cssW = Math.max(1, Math.round(CONFIG.logicalWidth * scale));
  const cssH = Math.max(1, Math.round(CONFIG.logicalHeight * scale));
  const nextW = Math.max(1, Math.round(cssW * dpr));
  const nextH = Math.max(1, Math.round(cssH * dpr));
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  if (canvas.width !== nextW || canvas.height !== nextH) {
    canvas.width = nextW;
    canvas.height = nextH;
  }
}

const levelRaw = Number(params.get('level') ?? '1');
const levelId = Number.isInteger(levelRaw) && levelRaw >= 1 && levelRaw <= 6 ? levelRaw : 1;
const review = params.get('review') === '1';
const debug = params.get('debug') === '1';
const pose = params.get('pose') || '';
const view = params.get('view') || '';
const smoke = params.get('smoke') === '1';
const seed = Number(params.get('seed') ?? '1') || 1;
const screen = params.get('screen') || '';

window.__EXPOSURE__ = {
  ready: false,
  screens: ['title', 'level-select', 'cutscene-prologue', 'cutscene-rooftop'],
  level: levelId,
  review,
};

const rng = createSeededRandom(seed);
const save = loadProgress();
const input = createInputControls(canvas, CONFIG.logicalWidth, CONFIG.logicalHeight);
const scenes = createSceneManager();
const renderer = createDebugRenderer(ctx, canvas);
const live = {
  world: loadLevel(getLevel(levelId)),
  session: null,
};
live.session = createPlaySession(live.world, save, pose, view);
const audio = createHotelAudio(save, { levelId, screen });
window.__EXPOSURE__.audio = audio;
window.__EXPOSURE__.session = live.session;
const frameState = { simTime: 0, review, debug, seed, pose, rng, save, input, session: live.session };

function remember(next) {
  frameState.session = next;
  window.__EXPOSURE__.session = next;
  window.__EXPOSURE__.level = live.world.id;
}

function playLevel(id) {
  live.world = loadLevel(getLevel(id));
  live.session = createPlaySession(live.world, save, '', '');
  remember(live.session);
  scenes.go('level');
}

function noteClear(id) {
  if (!save.cleared || typeof save.cleared !== 'object') save.cleared = {};
  save.cleared[id] = true;
  save.seenPrologue = true;
  saveProgress(save);
}

function rubyAtExit() {
  const exit = live.world.exit;
  const ruby = live.session?.ruby;
  if (!exit || !ruby || live.session.busted || ruby.hidden) return false;
  return Math.floor(ruby.x) === exit.col && Math.floor(ruby.y) === exit.row;
}

const paint = (alpha) => {
  fitCanvas();
  frameState.alpha = alpha;
  frameState.session = live.session;
  renderer.draw(live.world, frameState, alpha);
};

scenes.register('level', {
  update(dt) {
    if (!review) {
      frameState.simTime += dt;
      updatePlaySession(live.session, input, live.world, save, dt);
      audio.follow(live.session, live.world, input, frameState.simTime);
      const leave = input.pressed('Escape') && !live.session.busted;
      const atExit = rubyAtExit();
      const clear = atExit && evidenceComplete(live.session);
      if (atExit && !clear) touchExit(live.session);
      input.endFrame();
      if (leave) scenes.go('pause');
      else if (clear) scenes.go('cutscene', { scene: 'outro', levelId: live.world.id, then: 'cleared' });
      return;
    }
    input.endFrame();
  },
  render: paint,
});

scenes.register('title', createTitleScreen({
  ctx,
  renderer,
  input,
  audio,
  save,
  onStart() { scenes.go('cutscene', { scene: 'prologue', then: 'levels' }); },
  onContinue() {
    if (save.seenPrologue) scenes.go('levels');
    else scenes.go('cutscene', { scene: 'prologue', then: 'levels' });
  },
  onLevels() { scenes.go('levels'); },
}));

scenes.register('levels', createLevelSelect({
  ctx,
  input,
  save,
  showcase: review && screen === 'level-select',
  onPick(id) { scenes.go('cutscene', { scene: 'intro', levelId: id, then: 'play' }); },
  onBack() { scenes.go('title'); },
}));

scenes.register('cutscene', createCutsceneScreen({
  ctx,
  input,
  audio,
  onDone(done) {
    if (!done || done.scene === 'prologue' || !done.scene) {
      save.seenPrologue = true;
      saveProgress(save);
    }
    if (done?.then === 'play') {
      playLevel(done.levelId || 1);
      return;
    }
    if (done?.then === 'cleared') noteClear(done.levelId || live.world.id);
    scenes.go('levels');
  },
}));

scenes.register('pause', createPauseScreen({
  canvas,
  ctx,
  input,
  save,
  levelName: () => live.world.name,
  onResume() { scenes.go('level'); },
  onRetry() {
    restartPlaySession(live.session, live.world, save);
    remember(live.session);
    scenes.go('level');
  },
  onLevels() { scenes.go('levels'); },
  onTitle() { scenes.go('title'); },
}));

function bootScene() {
  if (screen === 'title') return scenes.go('title');
  if (screen === 'level-select') return scenes.go('levels');
  if (screen === 'cutscene-prologue') {
    return scenes.go('cutscene', { scene: 'prologue', then: 'levels', reveal: true });
  }
  if (screen === 'cutscene-rooftop') {
    return scenes.go('cutscene', { scene: 'intro', levelId: 4, then: 'play', reveal: true });
  }
  if (!params.has('level') && !review && !debug && !pose && !view) return scenes.go('title');
  return scenes.go('level');
}

bootScene();
if (scenes.name === 'level') {
  paint(1);
  if (review) {
    const reviewAt = [0, 6.5, 3.05, 2.4, 5.2, 6.2, 6.4];
    const seconds = reviewAt[levelId] || 5;
    fastForwardReview(live.session, input, live.world, save, seconds);
    frameState.simTime += seconds;
    presentReviewVoices(live.session, live.world);
    paint(1);
  }
} else {
  fitCanvas();
  scenes.render(1);
}
if (smoke && !review) runSmokeDrill(live.session, input, live.world, save, updatePlaySession);
window.__EXPOSURE__.ready = true;

startGameLoop({
  hz: CONFIG.simHz,
  update: (dt) => scenes.update(dt),
  render: (alpha) => scenes.render(alpha),
});

window.addEventListener('resize', () => {
  fitCanvas();
  scenes.render(1);
});
