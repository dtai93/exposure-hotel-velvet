/** Shared canvas UI: type, panels, stars, locks. Screens own the layout. */

export const FONT = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';
export const MONO = 'Consolas, "Courier New", monospace';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function fillRound(ctx, x, y, w, h, r, fill) {
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function strokeRound(ctx, x, y, w, h, r, stroke, width) {
  roundRect(ctx, x, y, w, h, r);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function hit(rect, x, y) {
  return !!rect && x >= rect.x && y >= rect.y && x <= rect.x + rect.w && y <= rect.y + rect.h;
}

export function setFont(ctx, weight, size, family = FONT) {
  ctx.font = `${weight} ${size}px ${family}`;
}

/** One click per press. arm() swallows the click that opened the screen. */
export function createPointerEdge() {
  let latch = false;
  let armed = true;
  return {
    arm() {
      armed = true;
      latch = true;
    },
    click(input) {
      const down = !!input.mouse.left;
      if (armed) {
        if (!down) armed = false;
        latch = down;
        return false;
      }
      const fired = down && !latch;
      latch = down;
      return fired;
    },
  };
}

export function drawStars(ctx, x, y, value, size) {
  const score = Math.max(0, Math.min(5, Number(value) || 0));
  const step = size * 2 + 3;
  for (let i = 0; i < 5; i += 1) {
    const amount = Math.max(0, Math.min(1, score - i));
    const cx = x + size + i * step;
    paintStar(ctx, cx, y, size, 'rgba(255,255,255,0.16)');
    if (amount <= 0) continue;
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx - size, y - size, size * 2 * amount, size * 2);
    ctx.clip();
    paintStar(ctx, cx, y, size, '#ffd76a');
    ctx.restore();
  }
}

function paintStar(ctx, cx, cy, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 5; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
    const mid = angle + Math.PI / 5;
    ctx.lineTo(cx + Math.cos(mid) * r * 0.42, cy + Math.sin(mid) * r * 0.42);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function drawLock(ctx, x, y, s, color = '#f4efe6') {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(1.6, s * 0.11);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -s * 0.08, s * 0.28, Math.PI, 0);
  ctx.stroke();
  roundRect(ctx, -s * 0.34, -s * 0.02, s * 0.68, s * 0.5, 2);
  ctx.fill();
  ctx.fillStyle = '#1a120c';
  ctx.beginPath();
  ctx.arc(0, s * 0.18, s * 0.07, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-1, s * 0.18, 2, s * 0.12);
  ctx.restore();
}

export function drawGhostBadge(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  fillRound(ctx, 0, 0, 78, 22, 11, 'rgba(8, 18, 22, 0.82)');
  strokeRound(ctx, 0.5, 0.5, 77, 21, 11, 'rgba(126, 255, 214, 0.85)', 1.25);
  ctx.fillStyle = '#9dffe0';
  ctx.beginPath();
  ctx.arc(12, 11, 5.2, Math.PI, 0);
  ctx.lineTo(16.2, 16);
  ctx.lineTo(14, 14.2);
  ctx.lineTo(12, 16.4);
  ctx.lineTo(10, 14.2);
  ctx.lineTo(7.8, 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#06221c';
  ctx.beginPath();
  ctx.arc(10.2, 10, 0.9, 0, Math.PI * 2);
  ctx.arc(13.6, 10, 0.9, 0, Math.PI * 2);
  ctx.fill();
  setFont(ctx, 700, 11);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#d8fff4';
  ctx.fillText('GHOST', 22, 11.5);
  ctx.restore();
}

export function drawKeycap(ctx, label, x, y) {
  setFont(ctx, 700, 12, MONO);
  const w = Math.max(18, ctx.measureText(label).width + 12);
  fillRound(ctx, x, y, w, 18, 4, 'rgba(255,255,255,0.08)');
  strokeRound(ctx, x, y, w, 18, 4, 'rgba(255,255,255,0.28)', 1);
  ctx.fillStyle = '#f6f1e8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + 9.5);
  return w;
}
