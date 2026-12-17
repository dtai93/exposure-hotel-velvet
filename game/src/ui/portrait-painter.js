/** Graphic-novel busts. Shaded planes, small lidded eyes, clothes you can name. */

const CAST = {
  ruby: {
    glow: '#4a1824', tone: ['#ffe0c8', '#e7b08a', '#a86c4c'], eye: '#3e5344', lip: '#b24a5c',
    hair: '#1a120e', hairStyle: 'bob', face: [50, 66], eyeScale: 1, brow: -0.18, mouth: 'smirk',
    blush: 0.16, cloth: 'trench', prop: 'none',
  },
  tofu: {
    glow: '#143028', tone: ['#ffe6d2', '#f0c4a4', '#c48a64'], eye: '#5a3a22', lip: '#c47070',
    hair: '#3a2418', hairStyle: 'messy', face: [54, 64], eyeScale: 1.12, brow: 0.2, mouth: 'open',
    freckles: true, blush: 0.12, cloth: 'hoodie', prop: 'headset',
  },
  victoria: {
    glow: '#1c2430', tone: ['#fff0e4', '#f4d2bc', '#c8a090'], eye: '#4a6a88', lip: '#b07a88',
    hair: '#b08a4a', hairStyle: 'updo', face: [52, 74], eyeScale: 0.96, brow: -0.28, mouth: 'stern',
    cloth: 'fur', prop: 'none',
  },
  richard: {
    glow: '#3a3018', tone: ['#ffd8b4', '#f0c09a', '#c48860'], eye: '#6a4a28', lip: '#c47868',
    hair: '#f0c04a', hairStyle: 'swoop', face: [64, 68], eyeScale: 1, brow: 0.12, mouth: 'smile',
    cloth: 'white-suit', prop: 'watch',
  },
  countess: {
    glow: '#4a1020', tone: ['#ffe4d4', '#f6d0b4', '#c89878'], eye: '#3a4a28', lip: '#c41030',
    hair: '#1a1010', hairStyle: 'updo', face: [56, 72], eyeScale: 1.05, brow: -0.34, mouth: 'smirk',
    beauty: true, cloth: 'red-dress', hat: 'brim', prop: 'none',
  },
  nico: {
    glow: '#241810', tone: ['#f0d0b0', '#e0b090', '#a87858'], eye: '#2a241c', lip: '#a86858',
    hair: '#1a140e', hairStyle: 'slick', face: [60, 66], eyeScale: 0.9, brow: 0.05, mouth: 'smirk',
    stubble: true, cloth: 'leather', prop: 'shades',
  },
  marge: {
    glow: '#141c2c', tone: ['#f0d2b8', '#d8b098', '#a07858'], eye: '#3a4038', lip: '#a07068',
    hair: '#b7bcc4', hairStyle: 'crew', face: [62, 68], eyeScale: 0.88, brow: -0.22, mouth: 'stern',
    cloth: 'navy', prop: 'mic',
  },
  moose: {
    glow: '#121214', tone: ['#e0b898', '#c89878', '#8a6048'], eye: '#2a2420', lip: '#a06050',
    hair: '#1a120e', hairStyle: 'crop', face: [70, 74], eyeScale: 0.82, brow: -0.1, mouth: 'stern',
    cloth: 'black-suit', prop: 'shades',
  },
  mouse: {
    glow: '#18141c', tone: ['#ffe0c8', '#f0c8a8', '#c49070'], eye: '#4a3428', lip: '#c47870',
    hair: '#24180e', hairStyle: 'crop', face: [46, 62], eyeScale: 1.15, brow: 0.28, mouth: 'open',
    cloth: 'black-suit', prop: 'shades',
  },
  gus: {
    glow: '#141c30', tone: ['#f0ccb0', '#e0b090', '#b08060'], eye: '#4a4038', lip: '#a87868',
    hair: '#3a342c', hairStyle: 'crop', face: [60, 66], eyeScale: 0.85, brow: 0.02, mouth: 'sleepy',
    wrinkles: true, cloth: 'uniform', hat: 'cap', prop: 'paper',
  },
  brenda: {
    glow: '#2a2430', tone: ['#ffe6d6', '#f6d0b8', '#d0a088'], eye: '#6a5038', lip: '#d07080',
    hair: '#c9842f', hairStyle: 'veil', face: [54, 68], eyeScale: 1.08, brow: 0.16, mouth: 'smile',
    blush: 0.2, veil: true, cloth: 'wedding', prop: 'fern',
  },
  hollis: {
    glow: '#1c242c', tone: ['#f0d4bc', '#e8c0a4', '#b08868'], eye: '#5a5048', lip: '#b08070',
    hair: '#c8c4bc', hairStyle: 'bed', face: [60, 70], eyeScale: 0.8, brow: 0.04, mouth: 'sleepy',
    wrinkles: true, cloth: 'robe', prop: 'none',
  },
  chef: {
    glow: '#301818', tone: ['#ffd0b4', '#f0c0a0', '#c08060'], eye: '#3a4030', lip: '#a05048',
    hair: '#f7f7f4', hairStyle: 'crew', face: [64, 68], eyeScale: 0.92, brow: -0.4, mouth: 'furious',
    cheeks: true, mustache: true, cloth: 'chef', hat: 'toque', prop: 'spoon',
  },
  bachelorette: {
    glow: '#401028', tone: ['#ffe0d0', '#f4c8b0', '#c88870'], eye: '#5a3828', lip: '#d44878',
    hair: '#f0c878', hairStyle: 'updo', face: [54, 68], eyeScale: 1.05, brow: 0.1, mouth: 'open',
    blush: 0.18, cloth: 'party', prop: 'none',
  },
};

const cache = new Map();

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}



function shoulders(ctx, kind, tone) {
  const skin = tone[1];
  ctx.fillStyle = '#120c10';
  ellipse(ctx, 140, 318, 138, 78);
  ctx.fill();
  if (kind === 'trench') {
    ctx.fillStyle = '#b8893e';
    ctx.beginPath();
    ctx.moveTo(32, 268);
    ctx.quadraticCurveTo(48, 232, 92, 244);
    ctx.lineTo(140, 286);
    ctx.lineTo(188, 244);
    ctx.quadraticCurveTo(232, 232, 248, 268);
    ctx.quadraticCurveTo(226, 360, 140, 372);
    ctx.quadraticCurveTo(54, 360, 32, 268);
    ctx.fill();
    ctx.fillStyle = '#8a6230';
    ctx.beginPath();
    ctx.moveTo(140, 260);
    ctx.lineTo(196, 250);
    ctx.quadraticCurveTo(230, 300, 200, 348);
    ctx.quadraticCurveTo(170, 320, 140, 260);
    ctx.fill();
    ctx.fillStyle = '#e6c27a';
    ctx.beginPath();
    ctx.moveTo(96, 228);
    ctx.lineTo(132, 292);
    ctx.lineTo(112, 240);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(184, 228);
    ctx.lineTo(148, 292);
    ctx.lineTo(168, 240);
    ctx.fill();
    ctx.fillStyle = '#5c4024';
    ctx.fillRect(86, 312, 108, 9);
    ctx.fillStyle = '#e4c27a';
    ctx.fillRect(126, 309, 18, 15);
  } else if (kind === 'hoodie') {
    ctx.fillStyle = '#1c2838';
    ctx.beginPath();
    ctx.moveTo(78, 236);
    ctx.quadraticCurveTo(64, 150, 140, 138);
    ctx.quadraticCurveTo(216, 150, 202, 236);
    ctx.quadraticCurveTo(140, 258, 78, 236);
    ctx.fill();
    ctx.fillStyle = '#2a3c54';
    ctx.beginPath();
    ctx.moveTo(34, 272);
    ctx.quadraticCurveTo(52, 236, 96, 250);
    ctx.lineTo(140, 276);
    ctx.lineTo(184, 250);
    ctx.quadraticCurveTo(228, 236, 246, 272);
    ctx.quadraticCurveTo(220, 358, 140, 370);
    ctx.quadraticCurveTo(60, 358, 34, 272);
    ctx.fill();
    ctx.fillStyle = '#3d5470';
    ellipse(ctx, 96, 278, 34, 20);
    ctx.fill();
    ctx.fillStyle = '#162030';
    ctx.beginPath();
    ctx.roundRect(102, 304, 76, 26, 8);
    ctx.fill();
    ctx.strokeStyle = '#d8d2c8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(126, 250);
    ctx.lineTo(120, 292);
    ctx.moveTo(154, 250);
    ctx.lineTo(160, 292);
    ctx.stroke();
    ctx.fillStyle = skin;
    ellipse(ctx, 140, 248, 16, 8);
    ctx.fill();
  } else if (kind === 'fur') {
    ctx.fillStyle = '#2a3142';
    ellipse(ctx, 140, 318, 118, 78);
    ctx.fill();
    ctx.fillStyle = 'rgba(214, 224, 238, 0.2)';
    ellipse(ctx, 114, 296, 32, 44);
    ctx.fill();
    ctx.strokeStyle = '#121820';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(112, 250);
    ctx.quadraticCurveTo(140, 288, 168, 250);
    ctx.stroke();
  } else if (kind === 'white-suit') {
    ctx.fillStyle = '#f7f4ee';
    ellipse(ctx, 140, 300, 126, 76);
    ctx.fill();
    ctx.fillStyle = '#e6c56a';
    ctx.fillRect(136, 250, 8, 48);
    ctx.fillStyle = '#fff';
    ellipse(ctx, 108, 278, 16, 10);
    ctx.fill();
  } else if (kind === 'red-dress') {
    ctx.fillStyle = '#d01230';
    ellipse(ctx, 140, 304, 126, 78);
    ctx.fill();
    ctx.fillStyle = '#7a0a1c';
    ellipse(ctx, 140, 268, 58, 22);
    ctx.fill();
    ctx.fillStyle = '#1a1012';
    ctx.fillRect(78, 286, 22, 40);
  } else if (kind === 'leather') {
    ctx.fillStyle = '#3a2a22';
    ellipse(ctx, 140, 300, 124, 76);
    ctx.fill();
    ctx.fillStyle = '#241810';
    ellipse(ctx, 140, 292, 90, 50);
    ctx.fill();
    ctx.strokeStyle = '#6a5344';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(140, 250);
    ctx.lineTo(140, 320);
    ctx.stroke();
  } else if (kind === 'navy') {
    ctx.fillStyle = '#24344e';
    ellipse(ctx, 140, 300, 128, 78);
    ctx.fill();
    ctx.fillStyle = '#f4f1ea';
    ellipse(ctx, 140, 268, 20, 12);
    ctx.fill();
    ctx.fillStyle = '#c42838';
    ctx.fillRect(168, 276, 14, 22);
    ctx.fillStyle = '#9eb0c4';
    ctx.fillRect(96, 286, 8, 18);
  } else if (kind === 'black-suit') {
    ctx.fillStyle = '#1a1a1e';
    ellipse(ctx, 140, 302, 132, 80);
    ctx.fill();
    ctx.fillStyle = '#f4f1ea';
    ellipse(ctx, 140, 264, 18, 14);
    ctx.fill();
    ctx.fillStyle = '#6a1c28';
    ctx.fillRect(136, 262, 8, 36);
  } else if (kind === 'uniform') {
    ctx.fillStyle = '#1a3264';
    ellipse(ctx, 140, 300, 124, 76);
    ctx.fill();
    ctx.fillStyle = '#f7f4ee';
    ellipse(ctx, 140, 266, 22, 12);
    ctx.fill();
    ctx.fillStyle = '#e4c27a';
    ellipse(ctx, 168, 292, 8, 8);
    ctx.fill();
  } else if (kind === 'wedding') {
    ctx.fillStyle = '#fbfbf8';
    ellipse(ctx, 140, 308, 136, 86);
    ctx.fill();
    ctx.fillStyle = '#e7e2da';
    ellipse(ctx, 140, 286, 80, 36);
    ctx.fill();
  } else if (kind === 'robe') {
    ctx.fillStyle = '#d5e2ee';
    ellipse(ctx, 140, 304, 126, 80);
    ctx.fill();
    ctx.fillStyle = '#a8b8c8';
    ctx.fillRect(108, 250, 64, 16);
    ctx.fillStyle = '#6a5040';
    ellipse(ctx, 214, 250, 18, 10);
    ctx.fill();
  } else if (kind === 'chef') {
    ctx.fillStyle = '#f7f7f4';
    ellipse(ctx, 140, 304, 128, 78);
    ctx.fill();
    ctx.fillStyle = '#c42838';
    ellipse(ctx, 140, 268, 36, 12);
    ctx.fill();
  } else if (kind === 'party') {
    ctx.fillStyle = '#e23b78';
    ellipse(ctx, 140, 304, 120, 76);
    ctx.fill();
    ctx.fillStyle = '#fff6ea';
    ctx.fillRect(96, 286, 88, 14);
    ctx.fillStyle = '#e23b78';
    ctx.font = '700 9px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PARTY', 140, 296);
  }
}

function neck(ctx, tone) {
  const g = ctx.createLinearGradient(118, 0, 164, 0);
  g.addColorStop(0, tone[2]);
  g.addColorStop(0.45, tone[1]);
  g.addColorStop(1, tone[2]);
  ctx.fillStyle = g;
  ctx.fillRect(120, 176, 40, 52);
}

function skull(ctx, p) {
  const [rx, ry] = p.face;
  const [hi, mid, lo] = p.tone;
  ctx.fillStyle = lo;
  ellipse(ctx, 142, 134, rx + 3, ry + 3);
  ctx.fill();
  ctx.fillStyle = mid;
  ellipse(ctx, 140, 130, rx, ry);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ellipse(ctx, 140, 130, rx * 0.98, ry * 0.96);
  ctx.clip();
  ctx.fillStyle = hi;
  ellipse(ctx, 122, 100, rx * 0.42, ry * 0.24);
  ctx.fill();
  // Warm jaw shade on the side away from the upper-left key. No grey.
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = 0.17;
  ctx.fillStyle = lo;
  ctx.beginPath();
  ctx.moveTo(140 + rx * 0.22, 130 + ry * 0.22);
  ctx.quadraticCurveTo(140 + rx * 0.72, 130 + ry * 0.38, 140 + rx * 0.46, 130 + ry * 0.86);
  ctx.quadraticCurveTo(140 + rx * 0.12, 130 + ry * 0.8, 140 - rx * 0.02, 130 + ry * 0.58);
  ctx.quadraticCurveTo(140 + rx * 0.18, 130 + ry * 0.46, 140 + rx * 0.22, 130 + ry * 0.22);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function ear(ctx, x, y, tone) {
  ctx.fillStyle = tone[2];
  ellipse(ctx, x, y, 10, 14);
  ctx.fill();
  ctx.fillStyle = tone[1];
  ellipse(ctx, x, y, 6, 9);
  ctx.fill();
}

function eyes(ctx, p) {
  const [rx] = p.face;
  const y = 128;
  const gap = Math.max(16, rx * 0.32);
  const s = Math.min(1.05, (p.eyeScale || 1) * 0.78);
  const lift = p.brow || 0;
  for (const side of [-1, 1]) {
    const x = 140 + side * gap;
    ctx.fillStyle = 'rgba(70, 36, 28, 0.28)';
    ellipse(ctx, x, y + 1, 10 * s, 6 * s);
    ctx.fill();
    ctx.fillStyle = '#f3ece4';
    ellipse(ctx, x, y + 1, 7.6 * s, 4.6 * s);
    ctx.fill();
    ctx.fillStyle = p.eye;
    ellipse(ctx, x + side * 0.7, y + 1.3, 3.1 * s, 3.2 * s);
    ctx.fill();
    ctx.fillStyle = '#140e0c';
    ellipse(ctx, x + side * 0.8, y + 1.5, 1.45 * s, 1.5 * s);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ellipse(ctx, x - side * 1.1, y + 0.2, 1, 1);
    ctx.fill();
    ctx.fillStyle = p.tone[2];
    ctx.beginPath();
    ctx.moveTo(x - 8.2 * s, y + 0.4);
    ctx.quadraticCurveTo(x, y - 6.4 * s, x + 8.2 * s, y + 0.2);
    ctx.quadraticCurveTo(x, y - 1.6 * s, x - 8.2 * s, y + 0.4);
    ctx.fill();
    ctx.strokeStyle = '#1a120e';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x - 8 * s, y);
    ctx.quadraticCurveTo(x, y - 6.2 * s, x + 8 * s, y);
    ctx.stroke();
    const outer = y - 15 - lift * 4;
    const inner = y - 15 - lift * 14;
    const leftY = side < 0 ? outer : inner;
    const rightY = side < 0 ? inner : outer;
    ctx.strokeStyle = p.hair;
    ctx.lineWidth = 3.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 11, leftY);
    const bow = lift < 0 ? 3 : -2;
    ctx.quadraticCurveTo(x, (leftY + rightY) / 2 + bow, x + 11, rightY);
    ctx.stroke();
  }
  if (lift < -0.22) {
    ctx.strokeStyle = 'rgba(70, 36, 24, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(132, 112);
    ctx.lineTo(140, 116);
    ctx.lineTo(148, 112);
    ctx.stroke();
  }
}

function nose(ctx, p) {
  ctx.strokeStyle = 'rgba(80, 40, 30, 0.28)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(140, 122);
  ctx.quadraticCurveTo(148, 138, 141, 148);
  ctx.stroke();
  ctx.fillStyle = 'rgba(120, 70, 54, 0.22)';
  ellipse(ctx, 134, 150, 3.2, 2);
  ctx.fill();
  ellipse(ctx, 146, 150, 3.2, 2);
  ctx.fill();
  void p;
}

function mouth(ctx, p) {
  ctx.save();
  ctx.translate(140, 168);
  ctx.fillStyle = p.lip;
  if (p.mouth === 'smile' || p.mouth === 'open') {
    ellipse(ctx, 0, 0, 16, 8);
    ctx.fill();
    if (p.mouth === 'open') {
      ctx.fillStyle = '#6a2430';
      ellipse(ctx, 0, 2, 10, 4);
      ctx.fill();
      ctx.fillStyle = '#f4f1ea';
      ctx.fillRect(-8, -2, 16, 3);
    }
  } else if (p.mouth === 'smirk') {
    ctx.beginPath();
    ctx.moveTo(-12, 1);
    ctx.quadraticCurveTo(0, 7, 13, -1);
    ctx.quadraticCurveTo(2, 3, -12, 1);
    ctx.fill();
  } else if (p.mouth === 'stern') {
    ctx.fillRect(-12, -1.5, 24, 3);
  } else if (p.mouth === 'sleepy') {
    ctx.fillRect(-12, 0, 24, 3);
  } else if (p.mouth === 'furious') {
    ellipse(ctx, 0, 2, 14, 9);
    ctx.fill();
    ctx.fillStyle = '#4a1520';
    ellipse(ctx, 0, 3, 8, 4);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ellipse(ctx, -4, -2, 5, 2);
  ctx.fill();
  ctx.restore();
}

function extras(ctx, p) {
  if (p.blush) {
    ctx.fillStyle = `rgba(214, 92, 92, ${p.blush})`;
    ellipse(ctx, 96, 150, 14, 8);
    ctx.fill();
    ellipse(ctx, 184, 150, 14, 8);
    ctx.fill();
  }
  if (p.freckles) {
    ctx.fillStyle = 'rgba(120, 64, 40, 0.45)';
    for (let i = 0; i < 10; i += 1) {
      const x = 112 + (i * 17) % 36;
      const y = 142 + (i % 3) * 5;
      ellipse(ctx, x, y, 1.1, 1.1);
      ctx.fill();
    }
  }
  if (p.beauty) {
    ctx.fillStyle = '#3a2018';
    ellipse(ctx, 172, 160, 2.1, 2.1);
    ctx.fill();
  }
  if (p.stubble) {
    ctx.fillStyle = 'rgba(40, 24, 16, 0.22)';
    ellipse(ctx, 140, 176, 28, 14);
    ctx.fill();
  }
  if (p.wrinkles) {
    ctx.strokeStyle = 'rgba(120, 70, 50, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(108, 112);
    ctx.quadraticCurveTo(120, 116, 132, 112);
    ctx.moveTo(150, 112);
    ctx.quadraticCurveTo(164, 116, 176, 112);
    ctx.moveTo(112, 186);
    ctx.quadraticCurveTo(140, 194, 168, 186);
    ctx.stroke();
  }
  if (p.cheeks) {
    ctx.fillStyle = 'rgba(214, 64, 48, 0.28)';
    ellipse(ctx, 104, 152, 16, 10);
    ctx.fill();
    ellipse(ctx, 176, 152, 16, 10);
    ctx.fill();
  }
  if (p.mustache) {
    ctx.fillStyle = '#3a2418';
    ellipse(ctx, 124, 164, 14, 6);
    ctx.fill();
    ellipse(ctx, 156, 164, 14, 6);
    ctx.fill();
  }
}

function hairShape(ctx, style) {
  ctx.beginPath();
  if (style === 'bob') {
    ctx.moveTo(64, 176);
    ctx.quadraticCurveTo(52, 78, 104, 44);
    ctx.quadraticCurveTo(140, 22, 178, 44);
    ctx.quadraticCurveTo(228, 78, 216, 176);
    ctx.quadraticCurveTo(204, 230, 174, 218);
    ctx.quadraticCurveTo(140, 204, 106, 218);
    ctx.quadraticCurveTo(76, 230, 64, 176);
    ctx.closePath();
  } else if (style === 'messy') {
    ctx.moveTo(68, 158);
    ctx.quadraticCurveTo(58, 86, 94, 60);
    ctx.lineTo(106, 28);
    ctx.lineTo(124, 56);
    ctx.lineTo(138, 20);
    ctx.lineTo(156, 54);
    ctx.lineTo(172, 22);
    ctx.lineTo(190, 58);
    ctx.quadraticCurveTo(232, 80, 216, 160);
    ctx.quadraticCurveTo(204, 200, 172, 186);
    ctx.quadraticCurveTo(140, 172, 108, 186);
    ctx.quadraticCurveTo(76, 200, 68, 158);
    ctx.closePath();
  } else if (style === 'updo' || style === 'veil') {
    ctx.moveTo(82, 158);
    ctx.quadraticCurveTo(72, 84, 110, 52);
    ctx.quadraticCurveTo(140, 32, 172, 52);
    ctx.quadraticCurveTo(210, 84, 198, 158);
    ctx.quadraticCurveTo(176, 130, 140, 124);
    ctx.quadraticCurveTo(104, 130, 82, 158);
    ctx.closePath();
  } else if (style === 'swoop') {
    ctx.moveTo(74, 134);
    ctx.quadraticCurveTo(76, 38, 150, 34);
    ctx.quadraticCurveTo(216, 42, 210, 102);
    ctx.quadraticCurveTo(184, 72, 148, 98);
    ctx.quadraticCurveTo(110, 66, 90, 114);
    ctx.quadraticCurveTo(80, 128, 74, 134);
    ctx.closePath();
  } else if (style === 'slick') {
    ctx.moveTo(80, 120);
    ctx.quadraticCurveTo(84, 56, 140, 44);
    ctx.quadraticCurveTo(200, 54, 208, 114);
    ctx.quadraticCurveTo(176, 94, 140, 100);
    ctx.quadraticCurveTo(100, 96, 80, 120);
    ctx.closePath();
  } else if (style === 'bed') {
    ctx.moveTo(74, 126);
    ctx.quadraticCurveTo(62, 60, 118, 42);
    ctx.quadraticCurveTo(170, 24, 208, 74);
    ctx.quadraticCurveTo(222, 110, 186, 124);
    ctx.quadraticCurveTo(140, 96, 94, 118);
    ctx.closePath();
  } else {
    ctx.moveTo(78, 124);
    ctx.quadraticCurveTo(74, 68, 114, 50);
    ctx.quadraticCurveTo(140, 36, 170, 50);
    ctx.quadraticCurveTo(212, 68, 204, 124);
    ctx.quadraticCurveTo(170, 104, 140, 108);
    ctx.quadraticCurveTo(106, 104, 78, 124);
    ctx.closePath();
  }
}

function hairFill(ctx, p) {
  ctx.fillStyle = p.hair;
  hairShape(ctx, p.hairStyle);
  ctx.fill();
  ctx.save();
  hairShape(ctx, p.hairStyle);
  ctx.clip();
  const shade = ctx.createLinearGradient(80, 28, 190, 180);
  shade.addColorStop(0, 'rgba(255, 236, 210, 0.2)');
  shade.addColorStop(0.55, 'rgba(255, 236, 210, 0)');
  shade.addColorStop(1, 'rgba(48, 26, 14, 0.42)');
  ctx.fillStyle = shade;
  ctx.fillRect(40, 8, 220, 240);
  const band = ctx.createLinearGradient(96, 36, 186, 100);
  band.addColorStop(0, 'rgba(255, 244, 224, 0)');
  band.addColorStop(0.45, 'rgba(255, 246, 230, 0.48)');
  band.addColorStop(1, 'rgba(255, 244, 224, 0)');
  ctx.fillStyle = band;
  ctx.beginPath();
  ctx.moveTo(104, 76);
  ctx.quadraticCurveTo(142, 44, 188, 82);
  ctx.quadraticCurveTo(148, 100, 104, 76);
  ctx.fill();
  ctx.restore();
}

function hairBehind(ctx, p) {
  hairFill(ctx, p);
  if (p.hairStyle !== 'updo' && p.hairStyle !== 'veil') return;
  ctx.fillStyle = p.hair;
  ellipse(ctx, 140, 40, 34, 26);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ellipse(ctx, 140, 40, 34, 26);
  ctx.clip();
  const band = ctx.createLinearGradient(108, 16, 172, 62);
  band.addColorStop(0, 'rgba(255, 246, 230, 0)');
  band.addColorStop(0.42, 'rgba(255, 244, 220, 0.5)');
  band.addColorStop(1, 'rgba(48, 26, 14, 0.28)');
  ctx.fillStyle = band;
  ctx.fillRect(100, 8, 84, 70);
  ctx.restore();
}

function hairFront(ctx, p) {
  const style = p.hairStyle;
  ctx.save();
  ctx.fillStyle = p.hair;
  ctx.strokeStyle = p.hair;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (style === 'updo' || style === 'veil') {
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(90, 112);
    ctx.quadraticCurveTo(108, 88, 124, 104);
    ctx.moveTo(190, 112);
    ctx.quadraticCurveTo(172, 88, 156, 104);
    ctx.stroke();
    ctx.restore();
    return;
  }
  ctx.beginPath();
  if (style === 'messy') {
    ctx.moveTo(84, 108);
    ctx.quadraticCurveTo(106, 66, 124, 94);
    ctx.quadraticCurveTo(140, 60, 156, 94);
    ctx.quadraticCurveTo(174, 66, 204, 108);
    ctx.quadraticCurveTo(160, 92, 140, 98);
    ctx.quadraticCurveTo(112, 92, 84, 108);
  } else if (style === 'swoop') {
    ctx.moveTo(86, 108);
    ctx.quadraticCurveTo(124, 60, 202, 104);
    ctx.quadraticCurveTo(150, 88, 96, 108);
    ctx.closePath();
  } else {
    ctx.moveTo(80, 106);
    ctx.quadraticCurveTo(108, 62, 140, 78);
    ctx.quadraticCurveTo(174, 60, 206, 106);
    ctx.quadraticCurveTo(176, 88, 154, 96);
    ctx.quadraticCurveTo(140, 102, 122, 94);
    ctx.quadraticCurveTo(100, 88, 80, 106);
  }
  ctx.fill();
  ctx.globalAlpha = 0.4;
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = 'rgba(24, 12, 8, 0.7)';
  ctx.beginPath();
  ctx.moveTo(116, 80);
  ctx.quadraticCurveTo(126, 92, 120, 100);
  ctx.moveTo(160, 76);
  ctx.quadraticCurveTo(170, 90, 162, 100);
  ctx.stroke();
  ctx.restore();
}

function hat(ctx, p) {
  if (p.hat === 'brim') {
    ctx.fillStyle = '#9a1024';
    ellipse(ctx, 140, 78, 108, 22);
    ctx.fill();
    ctx.fillStyle = '#d01230';
    ellipse(ctx, 140, 70, 46, 28);
    ctx.fill();
    ctx.fillStyle = '#7a0a1c';
    ellipse(ctx, 140, 78, 108, 8);
    ctx.fill();
  } else if (p.hat === 'cap') {
    ctx.fillStyle = '#f4f1ea';
    ellipse(ctx, 140, 86, 62, 22);
    ctx.fill();
    ctx.fillStyle = '#1a3264';
    ellipse(ctx, 140, 78, 52, 24);
    ctx.fill();
    ctx.fillStyle = '#e4c27a';
    ctx.fillRect(112, 74, 56, 5);
  } else if (p.hat === 'toque') {
    ctx.fillStyle = '#f7f7f4';
    ctx.fillRect(104, 28, 72, 62);
    ellipse(ctx, 140, 30, 36, 14);
    ctx.fill();
    ellipse(ctx, 140, 90, 48, 12);
    ctx.fill();
  } else if (p.veil) {
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.moveTo(100, 78);
    ctx.quadraticCurveTo(140, 40, 180, 78);
    ctx.lineTo(196, 168);
    ctx.quadraticCurveTo(140, 150, 84, 168);
    ctx.closePath();
    ctx.fill();
  }
}

function prop(ctx, p) {
  if (p.prop === 'can') {
    ctx.fillStyle = '#39e07a';
    ctx.fillRect(196, 214, 28, 40);
    ctx.fillStyle = '#102818';
    ctx.fillRect(196, 214, 28, 8);
    ctx.fillStyle = '#102818';
    ctx.font = '700 8px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ZZZ', 210, 238);
  } else if (p.prop === 'headset') {
    ctx.strokeStyle = '#12161c';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(140, 124, 78, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.fillStyle = '#1a1e26';
    ellipse(ctx, 66, 138, 14, 20);
    ctx.fill();
    ellipse(ctx, 214, 138, 14, 20);
    ctx.fill();
    ctx.fillStyle = '#3a4454';
    ellipse(ctx, 66, 136, 7, 10);
    ctx.fill();
    ellipse(ctx, 214, 136, 7, 10);
    ctx.fill();
    ctx.fillStyle = '#12161c';
    ctx.fillRect(206, 150, 5, 26);
    ctx.beginPath();
    ctx.roundRect(198, 172, 22, 10, 3);
    ctx.fill();
    ctx.fillStyle = '#39e07a';
    ctx.fillRect(202, 175, 8, 4);
  } else if (p.prop === 'shades') {
    ctx.fillStyle = '#120e0c';
    ctx.fillRect(96, 114, 36, 18);
    ctx.fillRect(148, 114, 36, 18);
    ctx.fillRect(130, 120, 20, 4);
    ctx.fillStyle = 'rgba(180, 210, 255, 0.35)';
    ctx.fillRect(100, 116, 10, 6);
  } else if (p.prop === 'paper') {
    ctx.fillStyle = '#f4f1ea';
    ctx.fillRect(78, 230, 70, 48);
    ctx.strokeStyle = '#c8c0b0';
    ctx.strokeRect(78, 230, 70, 48);
    ctx.fillStyle = '#1a3264';
    for (let i = 0; i < 4; i += 1) ctx.fillRect(86, 240 + i * 8, 40, 2);
  } else if (p.prop === 'fern') {
    ctx.fillStyle = '#1f6a3a';
    ctx.beginPath();
    ctx.moveTo(214, 250);
    ctx.quadraticCurveTo(236, 210, 250, 236);
    ctx.quadraticCurveTo(228, 230, 214, 250);
    ctx.fill();
  } else if (p.prop === 'spoon') {
    ctx.strokeStyle = '#d8d4cc';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(210, 250);
    ctx.lineTo(236, 196);
    ctx.stroke();
    ctx.fillStyle = '#f4f1ea';
    ellipse(ctx, 240, 188, 10, 12);
    ctx.fill();
  } else if (p.prop === 'watch') {
    ctx.fillStyle = '#e6c56a';
    ctx.fillRect(78, 286, 22, 8);
    ellipse(ctx, 78, 290, 7, 7);
    ctx.fill();
  } else if (p.prop === 'mic') {
    ctx.fillStyle = '#d0d6de';
    ctx.fillRect(206, 188, 8, 28);
    ctx.fillStyle = '#2a3138';
    ellipse(ctx, 210, 184, 8, 10);
    ctx.fill();
  }
}

function scarfAndPearls(ctx, p) {
  if (p.cloth === 'trench') {
    ctx.fillStyle = '#c41632';
    ctx.beginPath();
    ctx.moveTo(92, 222);
    ctx.quadraticCurveTo(140, 252, 190, 220);
    ctx.quadraticCurveTo(168, 240, 140, 262);
    ctx.quadraticCurveTo(108, 242, 92, 222);
    ctx.fill();
    ctx.fillStyle = '#e23b4e';
    ctx.beginPath();
    ctx.moveTo(104, 246);
    ctx.quadraticCurveTo(78, 286, 92, 332);
    ctx.lineTo(116, 326);
    ctx.quadraticCurveTo(104, 284, 122, 250);
    ctx.fill();
    ctx.fillStyle = '#8e1024';
    ctx.beginPath();
    ctx.moveTo(112, 250);
    ctx.quadraticCurveTo(100, 276, 108, 304);
    ctx.lineTo(122, 298);
    ctx.quadraticCurveTo(116, 274, 126, 252);
    ctx.fill();
  } else if (p.cloth === 'fur') {
    ctx.save();
    ctx.filter = 'blur(3px)';
    ctx.fillStyle = '#c8ae8a';
    ctx.beginPath();
    ctx.moveTo(32, 312);
    ctx.quadraticCurveTo(22, 252, 78, 248);
    ctx.quadraticCurveTo(112, 236, 140, 246);
    ctx.quadraticCurveTo(168, 236, 202, 248);
    ctx.quadraticCurveTo(258, 252, 248, 312);
    ctx.quadraticCurveTo(210, 288, 174, 304);
    ctx.quadraticCurveTo(140, 276, 106, 304);
    ctx.quadraticCurveTo(70, 288, 32, 312);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(242, 228, 206, 0.7)';
    ctx.beginPath();
    ctx.moveTo(50, 272);
    ctx.quadraticCurveTo(100, 248, 140, 258);
    ctx.quadraticCurveTo(180, 248, 230, 272);
    ctx.quadraticCurveTo(180, 264, 140, 270);
    ctx.quadraticCurveTo(100, 264, 50, 272);
    ctx.fill();
    ctx.restore();
    for (let i = 0; i < 7; i += 1) {
      const t = i / 6;
      const x = 116 + t * 48;
      const y = 222 + Math.sin(t * Math.PI) * 10;
      const pearl = i === 3 ? 4.2 : 3.1;
      ctx.fillStyle = i === 3 ? '#fffaf4' : '#f3eee6';
      ellipse(ctx, x, y, pearl, pearl);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ellipse(ctx, x - 1, y - 1.1, 1, 1);
      ctx.fill();
    }
  }
}

function sameHueFade(color) {
  if (typeof color === 'string' && color[0] === '#' && color.length === 7) return `${color}00`;
  return 'rgba(255,255,255,0)';
}

function catchLight(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 1, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, sameHueFade(color));
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function rimLight(ctx, color) {
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  catchLight(ctx, 118, 40, 28, color, 0.55);
  catchLight(ctx, 196, 78, 16, color, 0.4);
  catchLight(ctx, 72, 262, 18, color, 0.32);
  catchLight(ctx, 210, 264, 16, color, 0.28);
  ctx.restore();
}

function drawPerson(ctx, id, rim) {
  const p = CAST[id] || CAST.ruby;
  ctx.clearRect(0, 0, 280, 340);
  shoulders(ctx, p.cloth, p.tone);
  hairBehind(ctx, p);
  if (p.ears !== false && p.hat !== 'brim') {
    ear(ctx, 140 - p.face[0] - 4, 136, p.tone);
    ear(ctx, 140 + p.face[0] + 4, 136, p.tone);
  }
  neck(ctx, p.tone);
  skull(ctx, p);
  eyes(ctx, p);
  nose(ctx, p);
  mouth(ctx, p);
  extras(ctx, p);
  hairFront(ctx, p);
  hat(ctx, p);
  scarfAndPearls(ctx, p);
  prop(ctx, p);
  rimLight(ctx, rim || '#ffd7a8');
}

function sheetFor(id, rim) {
  const who = CAST[id] ? id : 'ruby';
  const light = rim || '#ffd7a8';
  const key = `${who}|${light}`;
  let sheet = cache.get(key);
  if (sheet) return sheet;
  sheet = document.createElement('canvas');
  sheet.width = 560;
  sheet.height = 680;
  const g = sheet.getContext('2d');
  g.scale(2, 2);
  drawPerson(g, who, light);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'destination-in';
  const fade = g.createRadialGradient(280, 300, 120, 280, 340, 390);
  fade.addColorStop(0, 'rgba(0,0,0,1)');
  fade.addColorStop(0.72, 'rgba(0,0,0,1)');
  fade.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = fade;
  g.fillRect(0, 0, 560, 680);
  cache.set(key, sheet);
  return sheet;
}

/** Draw a bust into the rectangle. Unknown ids fall back to Ruby. */
export function paintPortrait(ctx, id, x, y, w, h, rim) {
  const sheet = sheetFor(id, rim);
  ctx.drawImage(sheet, x, y, w, h);
}

export const PORTRAIT_IDS = Object.keys(CAST);
