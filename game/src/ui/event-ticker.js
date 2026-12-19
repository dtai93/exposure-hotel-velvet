/** Event ticker: cause and effect in plain words, bottom-left above the legend. */

import { playfield } from '../render/playfield.js';
import { COLORS, UI_FONT, measureLabel } from './ui-theme.js';

const LIFE = 5;

/** Push one ticker line. Identical text inside 2s merges into a ×N count. */
export function pushTickerEvent(session, kind, text, color = COLORS.text) {
  if (!session || !text) return;
  session.ticker = session.ticker || [];
  const now = session.time || 0;
  const last = session.ticker[session.ticker.length - 1];
  if (last && last.text === text && now - last.born < 2) {
    last.count = (last.count || 1) + 1;
    last.born = now;
    return;
  }
  session.ticker.push({ kind, text, color, born: now, count: 1 });
  while (session.ticker.length > 6) session.ticker.shift();
}

function areaWord(session, x, y) {
  const maskers = session.hearing?.maskers || [];
  let best = null;
  let bestDist = 9;
  for (const masker of maskers) {
    const dist = Math.hypot(masker.x - x, masker.y - y);
    if (dist < bestDist) {
      bestDist = dist;
      best = masker;
    }
  }
  if (best) return `the ${String(best.name || 'noise').toLowerCase()}`;
  const ruby = session.ruby;
  if (!ruby) return 'the floor';
  const dx = x - ruby.x;
  const dy = y - ruby.y;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'the east side' : 'the west side';
  return dy > 0 ? 'the south side' : 'the north side';
}

/**
 * Diff the sim once per frame and narrate what changed: guard states,
 * maskers, hiding, coins, near misses, evidence, CCTV loops.
 */
export function watchTickerEvents(session, world) {
  if (!session?.cast) return;
  const seen = session.tickerSeen || (session.tickerSeen = {
    states: new Map(), maskers: new Map(), hidden: false,
    nearMisses: 0, evidence: new Set(), dropped: 0, loops: null, flash: false, dazzled: new Set(), intel: {},
  });
  for (const guard of session.cast) {
    if (guard.mind !== 'guard') continue;
    const prev = seen.states.get(guard.id);
    const state = guard.state || 'PATROL';
    if (prev && prev !== state) {
      const name = guard.name || guard.id;
      if (state === 'SUSPICIOUS') pushTickerEvent(session, 'suspicious', `${name}: "Huh?"`, COLORS.suspicious);
      else if (state === 'SEARCH') pushTickerEvent(session, 'search', `${name} lost you. Searching.`, COLORS.suspicious);
      else if (state === 'RETURN') pushTickerEvent(session, 'return', `${name} gave up. Back to patrol.`, COLORS.safe);
      else if (state === 'ALERT') pushTickerEvent(session, 'alert', `${name} spotted you! Radio call.`, COLORS.alert);
      else if (state === 'DISTRACTED') pushTickerEvent(session, 'distract', `${name} takes the bait.`, COLORS.hidden);
    }
    seen.states.set(guard.id, state);
    const isDazzled = guard.dazzled > 0;
    if (isDazzled && !seen.dazzled.has(guard.id)) {
      pushTickerEvent(session, 'flash',
        `FLASH GAMBIT ✦ ${guard.name || guard.id} dazzled ${guard.dazzled.toFixed(1)}s — move now.`,
        '#fff3b0');
    }
    if (isDazzled) seen.dazzled.add(guard.id);
    else seen.dazzled.delete(guard.id);
  }
  for (const masker of session.hearing?.maskers || []) {
    const prev = seen.maskers.get(masker.id);
    if (prev === false && masker.active) {
      const secs = Math.max(1, Math.round(masker.countdown || masker.on || 0));
      pushTickerEvent(session, 'masker', `${masker.name} — footsteps masked ${secs}s`, COLORS.hidden);
    }
    seen.maskers.set(masker.id, !!masker.active);
  }
  const hidden = !!session.ruby?.hidden;
  if (hidden && !seen.hidden) pushTickerEvent(session, 'hide', 'Hidden. Hold still.', COLORS.hidden);
  if (!hidden && seen.hidden) pushTickerEvent(session, 'hide', 'Out of hiding.', COLORS.secondary);
  seen.hidden = hidden;
  const nearMisses = session.stats?.nearMisses || 0;
  if (nearMisses > seen.nearMisses) {
    const worst = (session.cast || [])
      .filter((actor) => actor.mind === 'guard')
      .sort((a, b) => (b.suspicion || 0) - (a.suspicion || 0))[0];
    const pct = Math.round((worst?.suspicion || 0) * 100);
    pushTickerEvent(session, 'near-miss', `NEAR MISS — ${worst?.name || 'A guard'} hit ${pct}%.`, COLORS.gold);
  }
  seen.nearMisses = nearMisses;
  for (const kind of ['patrol', 'break']) {
    if (session.intel?.[kind] && !seen.intel[kind]) {
      seen.intel[kind] = true;
      pushTickerEvent(session, 'intel',
        kind === 'patrol'
          ? 'Developed: patrol loops deduced — THE WATCH knows more.'
          : 'Developed: break schedule deduced.',
        COLORS.camera || COLORS.gold);
    }
  }
  for (const item of session.story?.evidence || []) {
    if (item.got && !seen.evidence.has(item.id)) {
      seen.evidence.add(item.id);
      pushTickerEvent(session, 'photo', `Shutter! ${'★'.repeat(item.stars || 0)} — ${item.label}`, COLORS.camera);
    }
  }
  const dropped = session.gadgets?.dropped?.length || 0;
  if (dropped > seen.dropped) {
    const coin = session.gadgets.dropped[dropped - 1];
    const nearest = (session.cast || [])
      .filter((actor) => actor.mind === 'guard')
      .sort((a, b) => Math.hypot(a.x - coin.x, a.y - coin.y) - Math.hypot(b.x - coin.x, b.y - coin.y))[0];
    pushTickerEvent(
      session,
      'coin',
      `Coin clinks by ${areaWord(session, coin.x, coin.y)}. ${nearest?.name || 'A guard'} turns.`,
      COLORS.suspicious,
    );
  }
  seen.dropped = dropped;
  const loops = session.gadgets?.loops;
  if (seen.loops != null && loops != null && loops < seen.loops) {
    pushTickerEvent(session, 'cctv', 'Tofu loops a camera for 15s.', COLORS.hidden);
  }
  if (loops != null) seen.loops = loops;
  void world;
}

/** Three lines max, newest at the bottom, clear of legend and earpiece. */
export function drawEventTicker(ctx, session) {
  const lines = (session?.ticker || []).filter((line) => (session.time || 0) - line.born < LIFE);
  if (session) session.ticker = lines;
  const shown = lines.slice(-3);
  if (!shown.length) return;
  const view = playfield().view;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  shown.forEach((line, index) => {
    const age = (session.time || 0) - line.born;
    const alpha = Math.max(0, Math.min(1, (LIFE - age) / 0.4));
    const text = line.count > 1 ? `${line.text} ×${line.count}` : line.text;
    const font = UI_FONT(14.5, 800);
    const width = Math.min(view.w - 28, measureLabel(font, text, ctx) + 24);
    const y = view.y + view.h - 20 - (shown.length - 1 - index) * 28;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#f3e6c8';
    ctx.strokeStyle = '#1a120c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(view.x + 10, y - 13, width, 26, 7);
    ctx.fill();
    ctx.stroke();
    ctx.font = font;
    ctx.fillStyle = '#1a120c';
    ctx.fillText(text, view.x + 20, y + 0.5);
  });
  ctx.restore();
}
