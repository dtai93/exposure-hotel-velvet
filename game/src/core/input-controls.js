/** Dedicated blackout hotkey. Edge-triggered through pressed(), same as every other key. */
export const BLACKOUT_CODE = 'KeyB';

export function blackoutPressed(input) {
  return !!input?.pressed?.(BLACKOUT_CODE);
}

const BLOCKED = new Set([
  'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
  'Space', 'Tab',
]);

/** Keyboard, mouse and wheel in logical 1280×800 space. Call endFrame once per sim step. */
export function createInputControls(canvas, logicalWidth, logicalHeight) {
  const held = new Set();
  const edge = new Set();
  const mouse = { x: 0, y: 0, left: false, right: false, wheel: 0, inside: false };

  const toLogical = (event) => {
    const rect = canvas.getBoundingClientRect();
    const width = rect.width || logicalWidth;
    const height = rect.height || logicalHeight;
    mouse.x = ((event.clientX - rect.left) * logicalWidth) / width;
    mouse.y = ((event.clientY - rect.top) * logicalHeight) / height;
  };

  const onKeyDown = (event) => {
    if (BLOCKED.has(event.code)) event.preventDefault();
    if (!held.has(event.code)) edge.add(event.code);
    held.add(event.code);
  };
  const onKeyUp = (event) => {
    held.delete(event.code);
  };
  const onMove = (event) => {
    mouse.inside = true;
    toLogical(event);
  };
  const onLeave = () => {
    mouse.inside = false;
  };
  const onDown = (event) => {
    toLogical(event);
    if (event.button === 0) mouse.left = true;
    if (event.button === 2) mouse.right = true;
  };
  const onUp = (event) => {
    if (event.button === 0) mouse.left = false;
    if (event.button === 2) mouse.right = false;
  };
  const onWheel = (event) => {
    event.preventDefault();
    mouse.wheel += Math.sign(event.deltaY);
  };
  const onBlur = () => {
    held.clear();
    mouse.left = false;
    mouse.right = false;
  };
  const onContext = (event) => event.preventDefault();

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointerup', onUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  canvas.addEventListener('contextmenu', onContext);

  return {
    mouse,
    held(code) { return held.has(code); },
    pressed(code) { return edge.has(code); },
    inject(code, down) {
      if (down) {
        if (!held.has(code)) edge.add(code);
        held.add(code);
      } else held.delete(code);
    },
    endFrame() {
      edge.clear();
      mouse.wheel = 0;
    },
  };
}
