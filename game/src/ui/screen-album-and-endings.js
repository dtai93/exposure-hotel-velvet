/** Corkboard album, the three-stack choice, comics and the tabloid. */

import { CONFIG } from '../config.js';
import { unlockEnding } from '../core/save-progress.js';
import { CREDITS_LINE, ENDINGS, SHOWCASE_ALBUM, endingAvailability, endingById } from '../story/endings.js';
import { attachPrints } from '../player/photo-film.js';
import { newsStill, stillsFor } from '../player/photo-stills.js';
import { FONT, MONO, fillRound, strokeRound, setFont, hit, createPointerEdge } from './ui-draw.js';
import { contentAlmanacLine, contentStatLine } from './content-stats.js';
import { paintCork, paintPolaroid } from './polaroid-card.js';
import { choiceHits, paintEndingChoice, paintEndingComic, paintTabloid } from './ending-pages.js';

const LAYOUT = [
  [48, 108, -0.05], [300, 96, 0.04], [552, 118, -0.02], [820, 100, 0.05],
  [36, 430, 0.03], [292, 448, -0.04], [548, 424, 0.02], [804, 450, -0.05], [1040, 410, 0.04],
];

function pinsFor(photos) {
  const pins = [];
  photos.forEach((photo, i) => {
    if (!photo.twist) return;
    const spot = LAYOUT[i] || LAYOUT[LAYOUT.length - 1];
    pins.push({ x: spot[0] + 78, y: spot[1] + 16, photo });
  });
  return pins;
}

function paintString(ctx, pins) {
  if (pins.length < 2) return;
  ctx.save();
  ctx.strokeStyle = '#c4162a';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(80, 0, 10, 0.45)';
  ctx.shadowBlur = 2;
  ctx.beginPath();
  ctx.moveTo(pins[0].x, pins[0].y);
  for (let i = 1; i < pins.length; i += 1) {
    const prev = pins[i - 1];
    const next = pins[i];
    const bend = i % 2 === 0 ? -36 : 28;
    ctx.quadraticCurveTo((prev.x + next.x) / 2, (prev.y + next.y) / 2 + bend, next.x, next.y);
  }
  ctx.stroke();
  ctx.restore();
  for (const pin of pins) {
    ctx.fillStyle = '#8a1020';
    ctx.beginPath();
    ctx.arc(pin.x, pin.y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd0d4';
    ctx.beginPath();
    ctx.arc(pin.x - 1.4, pin.y - 1.4, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function createAlbumScreen({ ctx, input, save, onBack, onEndings }) {
  const pointer = createPointerEdge();
  let photos = [];
  let showcase = false;

  function backRect() {
    return { x: 36, y: 736, w: 180, h: 44 };
  }
  function endingRect() {
    return { x: 980, y: 736, w: 260, h: 44 };
  }

  return {
    enter(params) {
      showcase = !!params?.showcase;
      photos = showcase ? stillsFor(SHOWCASE_ALBUM) : attachPrints(save.album || []);
      pointer.arm();
    },
    update(dt) {
      void dt;
      const click = pointer.click(input);
      const back = backRect();
      const endings = endingRect();
      if (input.pressed('Escape') || (click && hit(back, input.mouse.x, input.mouse.y))) onBack?.();
      else if ((input.pressed('Enter') || (click && hit(endings, input.mouse.x, input.mouse.y))) && (showcase || photos.length)) {
        onEndings?.();
      }
      input.endFrame();
    },
    render() {
      const dpr = ctx.canvas.width / CONFIG.logicalWidth;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintCork(ctx, 0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
      ctx.fillStyle = 'rgba(40, 18, 8, 0.28)';
      ctx.fillRect(0, 0, CONFIG.logicalWidth, 78);
      setFont(ctx, 800, 28, FONT);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#f7f1e6';
      ctx.fillText('The Corkboard', 36, 36);
      setFont(ctx, 600, 15, FONT);
      ctx.fillStyle = '#f3e6d4';
      ctx.fillText('Red string is the twist. Everything else is just expensive gossip.', 280, 40);
      setFont(ctx, 700, 13, MONO);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#f0c14a';
      ctx.fillText(contentStatLine(), 36, 62);
      ctx.textAlign = 'right';
      ctx.fillText(contentAlmanacLine(), CONFIG.logicalWidth - 28, 62);
      ctx.textAlign = 'left';
      if (!photos.length) {
        fillRound(ctx, 390, 280, 500, 180, 8, '#f6f1e6');
        setFont(ctx, 700, 22, '"Segoe Print", "Comic Sans MS", cursive');
        ctx.fillStyle = '#2a2118';
        ctx.textAlign = 'center';
        ctx.fillText('No prints yet.', 640, 350);
        ctx.fillText('Fifty thousand says that changes.', 640, 388);
      } else {
        const pins = pinsFor(photos);
        paintString(ctx, pins);
        photos.slice(0, LAYOUT.length).forEach((photo, i) => {
          const spot = LAYOUT[i];
          paintPolaroid(ctx, { ...photo, rot: spot[2] }, spot[0], spot[1], 168, 206);
        });
        for (const pin of pins) {
          ctx.fillStyle = '#8a1020';
          ctx.beginPath();
          ctx.arc(pin.x, pin.y, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffd0d4';
          ctx.beginPath();
          ctx.arc(pin.x - 1.4, pin.y - 1.4, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      const back = backRect();
      const endings = endingRect();
      fillRound(ctx, back.x, back.y, back.w, back.h, 8, 'rgba(20,10,8,0.78)');
      strokeRound(ctx, back.x, back.y, back.w, back.h, 8, '#f0c14a', 1.5);
      fillRound(ctx, endings.x, endings.y, endings.w, endings.h, 8, 'rgba(20,10,8,0.78)');
      strokeRound(ctx, endings.x, endings.y, endings.w, endings.h, 8, '#f0c14a', 1.5);
      setFont(ctx, 700, 16, FONT);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f7f3ea';
      ctx.fillText('Back', back.x + back.w / 2, back.y + 22);
      ctx.fillText('Who gets them?', endings.x + endings.w / 2, endings.y + 22);
    },
  };
}

export function createEndingScreen({ ctx, input, save, onDone }) {
  const pointer = createPointerEdge();
  let mode = 'choice';
  let index = 0;
  let ending = ENDINGS[2];
  let beat = 0;
  let showcase = false;
  let paperPhoto = null;

  function openMap() {
    if (showcase) return { paid: true, picture: true, snoop: true };
    return endingAvailability(save);
  }

  function pick(id) {
    const open = openMap();
    if (!open[id]) return;
    ending = endingById(id);
    beat = 0;
    mode = id === 'snoop' && showcase ? 'paper' : 'comic';
    if (!showcase) unlockEnding(save, id);
  }

  return {
    enter(params) {
      showcase = !!params?.showcase;
      mode = params?.page === 'paper' || params?.page === 'snoop' ? 'paper' : (params?.page || 'choice');
      if (mode === 'snoop') mode = 'paper';
      ending = endingById('snoop');
      beat = 0;
      index = 2;
      paperPhoto = newsStill(save, showcase);
      pointer.arm();
    },
    update(dt) {
      void dt;
      const click = pointer.click(input);
      if (mode === 'choice') {
        const hits = choiceHits();
        const hover = hits.findIndex((rect) => hit(rect, input.mouse.x, input.mouse.y));
        if (hover >= 0) index = hover;
        if (input.pressed('ArrowLeft')) index = (index + 2) % 3;
        if (input.pressed('ArrowRight')) index = (index + 1) % 3;
        if (input.pressed('Escape')) onDone?.();
        else if (input.pressed('Enter') || input.pressed('Space')) pick(ENDINGS[index].id);
        else if (click && hover >= 0) pick(ENDINGS[hover].id);
      } else if (mode === 'comic') {
        if (input.pressed('Escape')) onDone?.();
        else if (click || input.pressed('Enter') || input.pressed('Space')) {
          if (beat >= ending.beats.length - 1) mode = ending.id === 'snoop' ? 'paper' : 'credits';
          else beat += 1;
        }
      } else if (click || input.pressed('Enter') || input.pressed('Space') || input.pressed('Escape')) onDone?.();
      input.endFrame();
    },
    render() {
      const dpr = ctx.canvas.width / CONFIG.logicalWidth;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (mode === 'paper') {
        paintTabloid(ctx, paperPhoto);
        return;
      }
      if (mode === 'choice') {
        paintEndingChoice(ctx, openMap(), index);
        return;
      }
      if (mode === 'credits') {
        ctx.fillStyle = '#100c10';
        ctx.fillRect(0, 0, CONFIG.logicalWidth, CONFIG.logicalHeight);
        setFont(ctx, 800, 36, FONT);
        ctx.fillStyle = '#f0c14a';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ending.title, 640, 300);
        setFont(ctx, 500, 18, FONT);
        ctx.fillStyle = '#f6f1e8';
        ctx.fillText(CREDITS_LINE, 640, 380);
        ctx.fillStyle = '#e4c27a';
        ctx.fillText(ending.blurb, 640, 430);
        return;
      }
      paintEndingComic(ctx, ending, beat);
    },
  };
}
