/** Fixed 60 Hz simulation. render receives the leftover fraction of a step for interpolation. */
export function startGameLoop({ update, render, hz = 60 }) {
  const stepMs = 1000 / hz;
  let accumulator = 0;
  let last = performance.now();
  let frame = 0;
  let stopped = false;

  const tick = (now) => {
    if (stopped) return;
    let elapsed = now - last;
    last = now;
    if (elapsed > 250) elapsed = 250;
    accumulator += elapsed;
    let steps = 0;
    while (accumulator >= stepMs && steps < 5) {
      update(stepMs / 1000);
      accumulator -= stepMs;
      steps += 1;
    }
    const alpha = accumulator / stepMs;
    render(alpha);
    frame = requestAnimationFrame(tick);
  };

  frame = requestAnimationFrame(tick);
  return {
    stop() {
      stopped = true;
      cancelAnimationFrame(frame);
    },
  };
}
