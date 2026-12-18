/**
 * Signature-mechanic hook line, shown for the first seconds of a floor:
 * the one sentence that says what makes EXPOSURE different. Hidden in the
 * tactical overview (LEARN THE PATROLS owns that frame) and once the run
 * is underway, so it never becomes permanent HUD clutter.
 */
const HOOK_TEXT = "Snap evidence — every developed photo reveals a guard's schedule.";
const HOOK_SECONDS = 8;

export function drawSignatureHook(ctx, session) {
  if (!session || session.busted) return;
  const time = session.time || 0;
  if (time > HOOK_SECONDS) return;
  if ((session.camera?.blend || 0) > 0.45) return;
  const fadeIn = Math.min(1, time / 0.6);
  const fadeOut = Math.min(1, (HOOK_SECONDS - time) / 1.2);
  const alpha = Math.max(0, Math.min(fadeIn, fadeOut));
  if (alpha < 0.02) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = '700 15px Segoe UI, sans-serif';
  const width = ctx.measureText(HOOK_TEXT).width + 36;
  const x = 590 - width / 2;
  const y = 676;
  ctx.fillStyle = 'rgba(14, 10, 12, 0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, width, 28, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232, 197, 107, 0.9)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#f6ead2';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(HOOK_TEXT, 590, y + 14);
  ctx.restore();
}
