/** Panel backdrops. Each one hints at the room without stealing the portrait. */

function sky(ctx, w, h, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function windowGrid(ctx, x, y, w, h, cols, rows, lit) {
  ctx.fillStyle = '#0c1218';
  ctx.fillRect(x, y, w, h);
  const gw = (w - 8) / cols;
  const gh = (h - 8) / rows;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      ctx.fillStyle = lit(c, r);
      ctx.fillRect(x + 4 + c * gw, y + 4 + r * gh, gw - 3, gh - 3);
    }
  }
}

function rain(ctx, w, h, time) {
  ctx.strokeStyle = 'rgba(190, 220, 255, 0.35)';
  ctx.lineWidth = 1;
  const drift = (time * 80) % 40;
  ctx.beginPath();
  for (let i = 0; i < 28; i += 1) {
    const x = (i * 37 + drift) % (w + 20) - 10;
    const y = (i * 53 + drift * 1.4) % h;
    ctx.moveTo(x, y);
    ctx.lineTo(x + 6, y + 16);
  }
  ctx.stroke();
}

function lamp(ctx, x, y) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, 90);
  g.addColorStop(0, 'rgba(255, 196, 110, 0.55)');
  g.addColorStop(1, 'rgba(255, 160, 60, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c27a';
  ctx.fillRect(x - 8, y - 4, 16, 8);
  ctx.fillStyle = '#6a5030';
  ctx.fillRect(x - 3, y, 6, 28);
}

function monitor(ctx, x, y, mw, mh, paint) {
  ctx.fillStyle = '#14181e';
  ctx.beginPath();
  ctx.roundRect(x, y, mw, mh, 6);
  ctx.fill();
  ctx.fillStyle = '#07090d';
  ctx.fillRect(x + 7, y + 7, mw - 14, mh - 18);
  paint(x + 7, y + 7, mw - 14, mh - 18);
  ctx.fillStyle = '#2c323a';
  ctx.fillRect(x + mw * 0.5 - 14, y + mh - 9, 28, 6);
}

/** Tofu's cargo van: dim shell, ceiling LED, two live screens. */
function paintVan(ctx, w, h) {
  sky(ctx, w, h, '#080a10', '#14161c');
  ctx.fillStyle = '#10141a';
  for (let i = 0; i < 7; i += 1) ctx.fillRect(0, 22 + i * (h * 0.08), w, 2);
  const wash = ctx.createLinearGradient(0, 0, 0, 42);
  wash.addColorStop(0, 'rgba(90, 255, 214, 0.28)');
  wash.addColorStop(1, 'rgba(90, 255, 214, 0)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, w, 42);
  ctx.save();
  ctx.shadowColor = '#5ef0d0';
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#d8fff6';
  ctx.fillRect(14, 8, w - 28, 3);
  ctx.restore();
  const mw = w * 0.4;
  const mh = h * 0.46;
  const my = 22;
  monitor(ctx, w * 0.05, my, mw, mh, (x, y, sw, sh) => {
    ctx.fillStyle = '#06140f';
    ctx.fillRect(x, y, sw, sh);
    ctx.fillStyle = '#62ffb4';
    ctx.font = '12px Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const rows = ['> link earpiece', '  signal  STRONG', '  cam 04   LIVE', '  door    LOCKED', '  spoof   ready'];
    rows.forEach((row, i) => ctx.fillText(row, x + 8, y + 8 + i * 16));
    ctx.fillStyle = 'rgba(98, 255, 180, 0.85)';
    ctx.fillRect(x + 8, y + 8 + rows.length * 16, 8, 12);
  });
  monitor(ctx, w * 0.52, my, mw, mh, (x, y, sw, sh) => {
    const g = ctx.createLinearGradient(x, y, x, y + sh);
    g.addColorStop(0, '#123044');
    g.addColorStop(1, '#081018');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, sw, sh);
    ctx.strokeStyle = 'rgba(160, 214, 255, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 10, y + sh * 0.55);
    ctx.lineTo(x + sw * 0.7, y + sh * 0.48);
    ctx.lineTo(x + sw - 12, y + sh * 0.62);
    ctx.moveTo(x + sw * 0.38, y + 10);
    ctx.lineTo(x + sw * 0.46, y + sh - 16);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(160, 214, 255, 0.35)';
    ctx.strokeRect(x + 8, y + 8, sw - 16, sh - 20);
    ctx.fillStyle = '#ff5b6a';
    ctx.beginPath();
    ctx.arc(x + sw * 0.64, y + sh * 0.46, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e7f4ff';
    ctx.font = '12px Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText('HOTEL VELVET', x + 10, y + sh - 6);
  });
  ctx.fillStyle = '#16120f';
  ctx.fillRect(0, h * 0.74, w, h * 0.26);
  ctx.fillStyle = '#3a322c';
  ctx.fillRect(0, h * 0.72, w, 6);
  ctx.fillStyle = 'rgba(90, 150, 255, 0.45)';
  ctx.fillRect(w * 0.05, h * 0.72 - 4, w * 0.87, 3);
  const canX = w * 0.78;
  const canY = h * 0.8;
  ctx.fillStyle = '#2ee0a0';
  ctx.beginPath();
  ctx.roundRect(canX, canY, 20, 32, 4);
  ctx.fill();
  ctx.fillStyle = '#123028';
  ctx.fillRect(canX, canY, 20, 6);
  ctx.fillStyle = '#e23b4a';
  ctx.beginPath();
  ctx.roundRect(canX - 28, canY + 8, 16, 24, 3);
  ctx.fill();
}

export function paintPlace(ctx, place, w, h, time) {
  if (place === 'office') {
    sky(ctx, w, h, '#101820', '#243044');
    ctx.fillStyle = '#0c141c';
    ctx.fillRect(w * 0.34, 8, w * 0.62, h * 0.7);
    ctx.fillStyle = '#162433';
    ctx.beginPath();
    ctx.moveTo(w * 0.38, h * 0.68);
    ctx.lineTo(w * 0.46, h * 0.28);
    ctx.lineTo(w * 0.58, h * 0.48);
    ctx.lineTo(w * 0.7, h * 0.18);
    ctx.lineTo(w * 0.86, h * 0.42);
    ctx.lineTo(w * 0.94, h * 0.3);
    ctx.lineTo(w * 0.94, h * 0.68);
    ctx.fill();
    for (let i = 0; i < 28; i += 1) {
      const x = w * 0.4 + (i * 37) % (w * 0.5);
      const y = 24 + (i * 29) % (h * 0.5);
      ctx.fillStyle = i % 4 === 0 ? '#ffd59a' : i % 3 === 0 ? '#8ec6ff' : '#234258';
      ctx.fillRect(x, y, 7, 10);
    }
    rain(ctx, w, h, time);
    ctx.fillStyle = '#3a2a22';
    ctx.fillRect(0, h * 0.7, w, h * 0.3);
    lamp(ctx, 54, h * 0.58);
    ctx.fillStyle = '#f4efe4';
    ctx.save();
    ctx.translate(22, h * 0.76);
    ctx.rotate(-0.08);
    ctx.fillRect(0, 0, 42, 26);
    ctx.fillStyle = '#c42838';
    ctx.font = '700 8px Segoe UI, sans-serif';
    ctx.fillText('PAST DUE', 4, 16);
    ctx.restore();
  } else if (place === 'doorway') {
    sky(ctx, w, h, '#120e14', '#241810');
    ctx.fillStyle = '#f3e2c0';
    ctx.beginPath();
    ctx.moveTo(w * 0.58, 0);
    ctx.lineTo(w * 0.92, 0);
    ctx.lineTo(w, h);
    ctx.lineTo(w * 0.42, h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(w * 0.62, 12, w * 0.22, 18);
  } else if (place === 'desk') {
    sky(ctx, w, h, '#16100c', '#3a2c22');
    lamp(ctx, w * 0.72, h * 0.22);
    ctx.fillStyle = '#5c4030';
    ctx.fillRect(0, h * 0.46, w, h * 0.54);
    ctx.fillStyle = '#e6d2b0';
    ctx.fillRect(0, h * 0.46, w, 8);
    const ex = w * 0.4;
    const ey = h * 0.54;
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(-0.06);
    ctx.fillStyle = '#e4d3b4';
    ctx.fillRect(0, 0, 148, 84);
    ctx.strokeStyle = '#9a7c58';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, 148, 84);
    ctx.fillStyle = '#f7f1e6';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(74, 34);
    ctx.lineTo(148, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1c7a3e';
    ctx.fillRect(16, 42, 104, 28);
    ctx.fillStyle = '#f4f8f2';
    ctx.font = '800 16px Segoe UI, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('$50,000', 24, 62);
    ctx.restore();
    const cx = w * 0.7;
    const cy = h * 0.56;
    ctx.strokeStyle = '#6a3030';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx + 8, cy);
    ctx.quadraticCurveTo(cx + 50, cy - 34, cx + 112, cy + 4);
    ctx.stroke();
    ctx.fillStyle = '#1a140e';
    ctx.beginPath();
    ctx.roundRect(cx, cy, 124, 74, 8);
    ctx.fill();
    ctx.fillStyle = '#2c241c';
    ctx.fillRect(cx + 10, cy + 12, 62, 48);
    ctx.fillStyle = '#d5e8f4';
    ctx.beginPath();
    ctx.arc(cx + 92, cy + 37, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#0c0a08';
    ctx.stroke();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(cx + 92, cy + 37, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.arc(cx + 84, cy + 28, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (place === 'van') {
    paintVan(ctx, w, h);
  } else if (place === 'parking') {
    sky(ctx, w, h, '#12161c', '#2a3038');
    ctx.fillStyle = '#3a4048';
    ctx.fillRect(0, h * 0.62, w, h * 0.38);
    ctx.strokeStyle = '#e2c14a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.78);
    ctx.lineTo(w, h * 0.78);
    ctx.stroke();
    ctx.fillStyle = '#f4f7fb';
    ctx.fillRect(w * 0.48, h * 0.5, w * 0.4, h * 0.28);
    ctx.fillStyle = '#9bb0c4';
    ctx.fillRect(w * 0.5, h * 0.54, w * 0.16, h * 0.1);
    ctx.fillStyle = '#111';
    ctx.font = '700 11px Consolas, monospace';
    ctx.fillText('KIBBLE-1', w * 0.62, h * 0.74);
    ctx.fillStyle = '#d8ecff';
    ctx.fillRect(12, 16, w * 0.3, 8);
  } else if (place === 'lobby' || place === 'fern') {
    sky(ctx, w, h, '#1a1216', '#3a2a22');
    ctx.fillStyle = '#e7dcc8';
    ctx.fillRect(0, h * 0.7, w, h * 0.3);
    ctx.strokeStyle = 'rgba(180, 150, 90, 0.4)';
    ctx.strokeRect(8, h * 0.72, w - 16, h * 0.2);
    const chandelier = ctx.createRadialGradient(w * 0.5, 8, 4, w * 0.5, 20, 80);
    chandelier.addColorStop(0, 'rgba(255, 214, 150, 0.9)');
    chandelier.addColorStop(1, 'rgba(255, 180, 80, 0)');
    ctx.fillStyle = chandelier;
    ctx.fillRect(0, 0, w, 100);
    ctx.fillStyle = '#e8c56a';
    ctx.beginPath();
    ctx.arc(w * 0.5, 18, 8, 0, Math.PI * 2);
    ctx.fill();
    if (place === 'fern') {
      ctx.fillStyle = '#1c6a3c';
      ctx.beginPath();
      ctx.arc(w * 0.72, h * 0.62, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#134e2c';
      ctx.beginPath();
      ctx.arc(w * 0.78, h * 0.56, 22, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (place === 'kitchen') {
    sky(ctx, w, h, '#14181c', '#2a3338');
    ctx.fillStyle = '#c5d0d4';
    ctx.fillRect(0, h * 0.58, w, h * 0.42);
    ctx.strokeStyle = '#8aa0a8';
    for (let x = 0; x < w; x += 18) {
      ctx.strokeRect(x, h * 0.58, 18, 18);
    }
    ctx.fillStyle = '#d8dde2';
    ctx.fillRect(16, h * 0.28, w * 0.5, h * 0.22);
    ctx.fillStyle = 'rgba(200, 220, 230, 0.35)';
    ctx.beginPath();
    ctx.arc(w * 0.3, h * 0.24, 16 + Math.sin(time * 2) * 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (place === 'laundry') {
    sky(ctx, w, h, '#1a1412', '#3a3028');
    ctx.fillStyle = '#6a5a4e';
    ctx.fillRect(0, h * 0.62, w, h * 0.38);
    for (let i = 0; i < 3; i += 1) {
      const x = 24 + i * (w * 0.22);
      ctx.fillStyle = '#e8e4de';
      ctx.fillRect(x, h * 0.38, 48, 56);
      ctx.fillStyle = '#163a44';
      ctx.beginPath();
      ctx.arc(x + 24, h * 0.38 + 28, 14, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (place === 'rooftop' || place === 'karaoke') {
    sky(ctx, w, h, '#12061c', '#3a1460');
    ctx.fillStyle = '#1a1030';
    for (let i = 0; i < 8; i += 1) ctx.fillRect(w * 0.05 + i * (w * 0.11), h * 0.42, w * 0.06, h * 0.2);
    const pool = ctx.createLinearGradient(0, h * 0.38, 0, h * 0.92);
    pool.addColorStop(0, '#0e6e86');
    pool.addColorStop(0.5, '#19c8de');
    pool.addColorStop(1, '#062833');
    ctx.fillStyle = pool;
    ctx.fillRect(w * 0.08, h * 0.4, w * 0.84, h * 0.42);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.52 + i * 12, w * 0.18 + i * 18, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    const signY = h * 0.58;
    ctx.save();
    ctx.fillStyle = '#ff4fa8';
    ctx.shadowColor = '#ff3fb4';
    ctx.shadowBlur = 14;
    ctx.font = '800 20px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('VELVET', w * 0.62, signY);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255, 210, 140, 0.75)';
    ctx.beginPath();
    ctx.moveTo(w * 0.12, h * 0.38);
    for (let x = w * 0.12; x < w * 0.9; x += 14) ctx.lineTo(x, h * 0.38 + Math.sin(x * 0.05 + time) * 3);
    ctx.stroke();
    ctx.fillStyle = '#ffd27a';
    for (let x = w * 0.16; x < w * 0.88; x += 22) {
      ctx.beginPath();
      ctx.arc(x, h * 0.38, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (place === 'vip') {
    sky(ctx, w, h, '#1a1014', '#3a2030');
    ctx.fillStyle = '#6a2040';
    ctx.fillRect(0, h * 0.7, w, h * 0.3);
    ctx.fillStyle = '#4a1830';
    for (let i = 0; i < 4; i += 1) ctx.fillRect(20 + i * 28, h * 0.78, 16, 8);
    for (let i = 0; i < 3; i += 1) {
      const x = w * 0.2 + i * w * 0.28;
      ctx.fillStyle = '#4a3028';
      ctx.fillRect(x, h * 0.28, 36, h * 0.42);
      ctx.fillStyle = '#e8c48a';
      ctx.fillRect(x + 14, h * 0.48, 8, 8);
      const sconce = ctx.createRadialGradient(x + 18, h * 0.26, 2, x + 18, h * 0.26, 28);
      sconce.addColorStop(0, 'rgba(255, 200, 120, 0.8)');
      sconce.addColorStop(1, 'rgba(255, 160, 60, 0)');
      ctx.fillStyle = sconce;
      ctx.beginPath();
      ctx.arc(x + 18, h * 0.26, 28, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (place === 'suite') {
    sky(ctx, w, h, '#070b16', '#102030');
    const tank = ctx.createLinearGradient(w * 0.45, 0, w, 0);
    tank.addColorStop(0, '#0a3040');
    tank.addColorStop(1, '#1ac8e0');
    ctx.fillStyle = tank;
    ctx.fillRect(w * 0.42, 12, w * 0.55, h * 0.7);
    ctx.fillStyle = '#f4c56a';
    ctx.beginPath();
    ctx.ellipse(w * 0.7, h * 0.4, 8, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(w * 0.82, h * 0.55, 10, 5, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a4030';
    ctx.fillRect(12, h * 0.62, w * 0.34, h * 0.22);
    ctx.fillStyle = '#7dffa1';
    ctx.fillRect(w * 0.16, h * 0.66, 10, 6);
  } else {
    sky(ctx, w, h, '#161018', '#2a2030');
  }
}
