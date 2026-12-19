import { CONFIG } from './config.js';
import { startGameLoop } from './core/game-loop.js';
import { createInputControls } from './core/input-controls.js';
import { createSeededRandom } from './core/seeded-random.js';
import { createSceneManager } from './core/scene-manager.js';
import { bindDifficulty } from './core/difficulty.js';
import { loadProgress, saveProgress } from './core/save-progress.js';
import { recordTrail } from './core/score-and-grade.js';
import { getLevel } from './levels/level-index.js';
import { applyMission } from './levels/shift-variants.js';
import { createDebugRenderer } from './render/renderer.js';
import { loadLevel } from './world/level-loader.js';
import { runSmokeDrill } from './core/smoke-drill.js';
import { presentReviewVoices } from './story/earpiece-tofu.js';
import { restoreCheckpoint } from './ai/alert-network.js';
import { evidenceComplete, touchExit } from './story/targets-and-moments.js';
import { applyReadableScene, createPlaySession, fastForwardReview, restartPlaySession, updatePlaySession } from './world/play-session.js';
import { auditReadableLabels } from './ui/label-audit.js';
import { createHotelAudio } from './audio/sound-effects.js';
import { createTitleScreen } from './ui/screen-title.js';
import { createLevelSelect } from './ui/screen-level-select.js';
import { createCutsceneScreen } from './ui/screen-cutscene.js';
import { createPauseScreen } from './ui/screen-pause.js';
import { createResultsScreen } from './ui/screen-results.js';
import { createBustedScreen } from './ui/screen-busted.js';
import { createAlbumScreen, createEndingScreen } from './ui/screen-album-and-endings.js';
import { createPhotoReviewScreen, drawPhotoReview, tickPhotoReview } from './ui/photo-review.js';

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
const levelId = Number.isInteger(levelRaw) && levelRaw >= 1 && levelRaw <= 12 ? levelRaw : 1;
const review = params.get('review') === '1';
const debug = params.get('debug') === '1';
const pose = params.get('pose') || '';
const view = params.get('view') || '';
const smoke = params.get('smoke') === '1';
const scene = params.get('scene') || '';
const audit = params.get('audit') === '1';
const seed = Number(params.get('seed') ?? '1') || 1;
const screen = params.get('screen') || '';
function missionFromQuery() {
  const wing = params.get('wing');
  const hour = params.get('hour');
  const night = params.get('night');
  if (wing && hour && night) return `${wing}:${hour}:${night}`;
  return params.get('shift') || 'evening';
}
const missionSpec = missionFromQuery();

window.__EXPOSURE__ = {
  ready: false,
  screens: ['title', 'level-select', 'cutscene-prologue', 'cutscene-rooftop', 'results', 'busted', 'album', 'ending', 'photo'],
  level: levelId,
  review,
};

const rng = createSeededRandom(seed);
const save = loadProgress();
bindDifficulty(save);
const input = createInputControls(canvas, CONFIG.logicalWidth, CONFIG.logicalHeight);
const scenes = createSceneManager();
const renderer = createDebugRenderer(ctx, canvas);
const live = {
  world: loadLevel(applyMission(getLevel(levelId), missionSpec)),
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

function playLevel(id, spec = 'evening') {
  live.world = loadLevel(applyMission(getLevel(id), spec));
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
  drawPhotoReview(ctx, live.session);
};

scenes.register('level', {
  update(dt) {
    if (!review) {
      frameState.simTime += dt;
      updatePlaySession(live.session, input, live.world, save, dt);
      recordTrail(live.session, dt);
      tickPhotoReview(live.session, dt);
      audio.follow(live.session, live.world, input, frameState.simTime);
      const leave = input.pressed('Escape') && !live.session.busted;
      const atExit = rubyAtExit();
      const clear = atExit && evidenceComplete(live.session);
      if (atExit && !clear) touchExit(live.session);
      input.endFrame();
      if (live.session.busted) scenes.go('busted', { session: live.session, world: live.world });
      else if (leave) scenes.go('pause');
      else if (clear) scenes.go('results', { levelId: live.world.id, session: live.session });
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
  onAlbum() { scenes.go('album', { showcase: false }); },
}));

scenes.register('levels', createLevelSelect({
  ctx,
  input,
  save,
  showcase: review && screen === 'level-select',
  onPick(id, shift) { scenes.go('cutscene', { scene: 'intro', levelId: id, shiftId: shift || 'evening', then: 'play' }); },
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
      playLevel(done.levelId || 1, done.shiftId || 'evening');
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

scenes.register('results', createResultsScreen({
  ctx,
  input,
  save,
  onNext(report) {
    const id = report?.levelId || live.world.id;
    if (id >= 6) scenes.go('ending', { page: 'choice' });
    else scenes.go('cutscene', { scene: 'outro', levelId: id, then: 'cleared' });
  },
  onRetry() {
    restartPlaySession(live.session, live.world, save);
    remember(live.session);
    scenes.go('level');
  },
  onAlbum() { scenes.go('album', { showcase: false }); },
}));

scenes.register('busted', createBustedScreen({
  canvas,
  ctx,
  renderer,
  input,
  save,
  onRetry() {
    restartPlaySession(live.session, live.world, save);
    remember(live.session);
    scenes.go('level');
  },
  onCheckpoint() {
    if (!restoreCheckpoint(live.session)) restartPlaySession(live.session, live.world, save);
    remember(live.session);
    scenes.go('level');
  },
  onQuit() { scenes.go('title'); },
}));

scenes.register('album', createAlbumScreen({
  ctx,
  input,
  save,
  onBack() { scenes.go(scenes.name === 'album' ? 'title' : 'title'); },
  onEndings() { scenes.go('ending', { page: 'choice', showcase: review && screen === 'album' }); },
}));

scenes.register('ending', createEndingScreen({
  ctx,
  input,
  save,
  onDone() { scenes.go('album', { showcase: review && screen === 'ending' }); },
}));

scenes.register('photo', createPhotoReviewScreen({
  canvas,
  ctx,
  renderer,
  input,
  save,
  onDone() { scenes.go('title'); },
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
  if (screen === 'results') return scenes.go('results', { showcase: true, levelId: 2 });
  if (screen === 'busted') return scenes.go('busted', { showcase: true });
  if (screen === 'album') return scenes.go('album', { showcase: true });
  if (screen === 'ending') return scenes.go('ending', { showcase: true, page: 'paper' });
  if (screen === 'photo') return scenes.go('photo');
  if (!params.has('level') && !review && !debug && !pose && !view) return scenes.go('title');
  return scenes.go('level');
}

bootScene();
if (scenes.name === 'level') {
  paint(1);
  if (review) {
    if (scene === 'cover') live.session.ruby.hidden = true;
    const reviewAt = [0, 6.5, 3.05, 2.4, 5.2, 6.2, 6.4];
    const seconds = reviewAt[levelId] || 5;
    fastForwardReview(live.session, input, live.world, save, seconds);
    frameState.simTime += seconds;
    presentReviewVoices(live.session, live.world);
    if (scene) applyReadableScene(live.session, live.world, scene);
    paint(1);
  }
  if (audit) auditReadableLabels(live.session, live.world, save);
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
