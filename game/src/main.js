import { CONFIG } from './config.js';
import { startGameLoop } from './core/game-loop.js';
import { createInputControls } from './core/input-controls.js';
import { createSeededRandom } from './core/seeded-random.js';
import { createSceneManager } from './core/scene-manager.js';
import { loadProgress } from './core/save-progress.js';
import { getLevel } from './levels/level-index.js';
import { createDebugRenderer } from './render/renderer.js';
import { loadLevel } from './world/level-loader.js';
import { runSmokeDrill } from './core/smoke-drill.js';
import { createPlaySession, fastForwardReview, updatePlaySession } from './world/play-session.js';
import { createHotelAudio } from './audio/sound-effects.js';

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

window.__EXPOSURE__ = { ready: false, screens: [], level: levelId, review };

const rng = createSeededRandom(seed);
const save = loadProgress();
const world = loadLevel(getLevel(levelId));
const input = createInputControls(canvas, CONFIG.logicalWidth, CONFIG.logicalHeight);
const scenes = createSceneManager();
const renderer = createDebugRenderer(ctx, canvas);
const session = createPlaySession(world, save, pose, view);
const audio = createHotelAudio(save, { levelId, screen });
window.__EXPOSURE__.audio = audio;
window.__EXPOSURE__.session = session;
const frameState = { simTime: 0, review, debug, seed, pose, rng, save, input, session };

const paint = (alpha) => {
  fitCanvas();
  frameState.alpha = alpha;
  renderer.draw(world, frameState, alpha);
};

scenes.register('level', {
  update(dt) {
    if (!review) {
      frameState.simTime += dt;
      updatePlaySession(session, input, world, save, dt);
      audio.follow(session, world, input, frameState.simTime);
    }
    input.endFrame();
  },
  render: paint,
});

scenes.go('level');
paint(1);
if (review) {
  const reviewAt = [0, 6.5, 3.05, 2.4, 5.2, 6.2, 6.4];
  const seconds = reviewAt[levelId] || 5;
  fastForwardReview(session, input, world, save, seconds);
  frameState.simTime += seconds;
  paint(1);
}
if (smoke && !review) runSmokeDrill(session, input, world, save, updatePlaySession);
window.__EXPOSURE__.ready = true;

startGameLoop({
  hz: CONFIG.simHz,
  update: (dt) => scenes.update(dt),
  render: (alpha) => scenes.render(alpha),
});

window.addEventListener('resize', () => paint(1));
