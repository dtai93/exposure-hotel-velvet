/** Procedural head-and-shoulder portraits. Flat-shaded, realistic, no photo assets. */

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

function radial(ctx, x, y, r0, r1, stops) {
  const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
  for (const [t, color] of stops) g.addColorStop(t, color);
  return g;
}

function glow(ctx, color) {
  ctx.fillStyle = radial(ctx, 140, 150, 20, 168, [[0, color], [1, 'rgba(0,0,0,0)']]);
  ellipse(ctx, 140, 168, 120, 140);
  ctx.fill();
}

function shoulders(ctx, kind, tone) {
  const skin = tone[1];
  ctx.fillStyle = '#120c10';
  ellipse(ctx, 140, 318, 138, 78);
  ctx.fill();
  if (kind === 'trench') {
    ctx.fillStyle = '#c4964e';
    ellipse(ctx, 140, 300, 130, 82);
    ctx.fill();
    ctx.fillStyle = '#e2b56a';
    ellipse(ctx, 108, 286, 46, 58);
    ctx.fill();
    ellipse(ctx, 176, 286, 46, 58);
    ctx.fill();
    ctx.fillStyle = '#8a5e30';
    ctx.beginPath();
    ctx.moveTo(118, 236);
    ctx.lineTo(140, 300);
    ctx.lineTo(162, 236);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ff2344';
    ctx.beginPath();
    ctx.moveTo(104, 232);
    ctx.quadraticCurveTo(140, 258, 178, 230);
    ctx.quadraticCurveTo(150, 248, 104, 232);
    ctx.fill();
    ctx.fillStyle = '#ff5a6e';
    ellipse(ctx, 126, 236, 10, 6);
    ctx.fill();
  } else if (kind === 'hoodie') {
    ctx.fillStyle = '#2c3848';
    ellipse(ctx, 140, 300, 124, 80);
    ctx.fill();
    ctx.fillStyle = '#3d4e68';
    ellipse(ctx, 140, 286, 108, 62);
    ctx.fill();
    ctx.fillStyle = '#1a2330';
    ellipse(ctx, 140, 268, 54, 28);
    ctx.fill();
    ctx.fillStyle = skin;
    ellipse(ctx, 140, 262, 22, 12);
    ctx.fill();
    ctx.fillStyle = '#39e07a';
    ctx.fillRect(198, 248, 26, 36);
    ctx.fillStyle = '#102818';
    ctx.fillRect(198, 248, 26, 7);
  } else if (kind === 'fur') {
    ctx.fillStyle = '#d5dae6';
    ellipse(ctx, 140, 308, 118, 72);
    ctx.fill();
    ctx.fillStyle = '#b7c0cc';
    ellipse(ctx, 140, 318, 70, 36);
    ctx.fill();
    ctx.fillStyle = '#f7f4ee';
    for (let i = 0; i < 11; i += 1) {
      ellipse(ctx, 62 + i * 16, 250 + (i % 3) * 6, 14, 10);
      ctx.fill();
    }
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 8; i += 1) {
      ellipse(ctx, 78 + i * 16, 246 + (i % 2) * 5, 8, 6);
      ctx.fill();
    }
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
  ellipse(ctx, 140, 132, rx + 2, ry + 2);
  ctx.fill();
  ctx.fillStyle = radial(ctx, 118, 108, 8, rx * 1.3, [[0, hi], [0.55, mid], [1, lo]]);
  ellipse(ctx, 140, 130, rx, ry);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ellipse(ctx, 116, 104, rx * 0.28, ry * 0.16);
  ctx.fill();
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
  const y = 124;
  const gap = Math.max(18, rx * 0.34);
  const s = p.eyeScale || 1;
  for (const side of [-1, 1]) {
    const x = 140 + side * gap;
    ctx.fillStyle = '#f7f4ee';
    ellipse(ctx, x, y, 13 * s, 8.5 * s);
    ctx.fill();
    ctx.fillStyle = p.eye;
    ellipse(ctx, x + side * 0.5, y + 0.4, 6.2 * s, 6.2 * s);
    ctx.fill();
    ctx.fillStyle = '#140e0c';
    ellipse(ctx, x + side * 0.6, y + 0.6, 2.7 * s, 2.7 * s);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ellipse(ctx, x - 2, y - 2, 1.6, 1.6);
    ctx.fill();
    ctx.strokeStyle = p.tone[2];
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x - 12 * s, y);
    ctx.quadraticCurveTo(x, y - 9 * s, x + 12 * s, y - 0.5);
    ctx.stroke();
    const lift = p.brow || 0;
    ctx.strokeStyle = p.hair;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x - 12, y - 16);
    ctx.quadraticCurveTo(x, y - 20 + lift * side * 18, x + 13, y - 15 - lift * 8);
    ctx.stroke();
  }
}

function nose(ctx, p) {
  ctx.strokeStyle = 'rgba(90, 40, 30, 0.35)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(140, 118);
  ctx.quadraticCurveTo(150, 140, 142, 150);
  ctx.stroke();
  ctx.fillStyle = 'rgba(90, 40, 30, 0.28)';
  ellipse(ctx, 132, 152, 5, 3);
  ctx.fill();
  ellipse(ctx, 148, 152, 5, 3);
  ctx.fill();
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
    ctx.moveTo(-14, 0);
    ctx.quadraticCurveTo(0, 8, 16, -2);
    ctx.quadraticCurveTo(2, 4, -14, 0);
    ctx.fill();
  } else if (p.mouth === 'stern') {
    ctx.fillRect(-14, -2, 28, 4);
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
    ctx.moveTo(72, 150);
    ctx.quadraticCurveTo(64, 78, 140, 62);
    ctx.quadraticCurveTo(216, 78, 208, 150);
    ctx.lineTo(196, 210);
    ctx.quadraticCurveTo(140, 196, 84, 210);
    ctx.closePath();
  } else if (style === 'messy') {
    ctx.moveTo(78, 130);
    ctx.quadraticCurveTo(70, 60, 110, 52);
    ctx.lineTo(128, 36);
    ctx.lineTo(146, 58);
    ctx.lineTo(168, 34);
    ctx.lineTo(188, 64);
    ctx.quadraticCurveTo(220, 70, 204, 140);
    ctx.lineTo(78, 130);
  } else if (style === 'updo' || style === 'veil') {
    ctx.moveTo(96, 120);
    ctx.quadraticCurveTo(90, 70, 140, 48);
    ctx.quadraticCurveTo(190, 70, 184, 120);
    ctx.quadraticCurveTo(140, 108, 96, 120);
    ctx.moveTo(112, 58);
    ctx.quadraticCurveTo(140, 18, 168, 58);
    ctx.quadraticCurveTo(140, 40, 112, 58);
  } else if (style === 'swoop') {
    ctx.moveTo(78, 120);
    ctx.quadraticCurveTo(90, 40, 200, 70);
    ctx.quadraticCurveTo(220, 90, 190, 108);
    ctx.quadraticCurveTo(140, 70, 90, 108);
    ctx.closePath();
  } else if (style === 'slick') {
    ctx.ellipse(140, 96, 62, 34, 0, 0, Math.PI * 2);
  } else if (style === 'bed') {
    ctx.ellipse(122, 88, 36, 22, -0.4, 0, Math.PI * 2);
    ctx.ellipse(172, 80, 24, 16, 0.5, 0, Math.PI * 2);
  } else {
    ctx.ellipse(140, 92, 58, 26, 0, 0, Math.PI * 2);
  }
}

function hairBehind(ctx, p) {
  ctx.fillStyle = p.hair;
  hairShape(ctx, p.hairStyle);
  ctx.fill();
  if (p.hairStyle === 'updo' || p.hairStyle === 'veil') {
    ctx.fillStyle = p.hair;
    ellipse(ctx, 140, 46, 28, 18);
    ctx.fill();
  }
}

function hairFront(ctx, p) {
  if (p.hairStyle === 'slick') {
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(108, 90);
    ctx.quadraticCurveTo(140, 74, 176, 96);
    ctx.stroke();
    return;
  }
  if (p.hairStyle === 'swoop') return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(60, 40, 160, 78);
  ctx.clip();
  ctx.fillStyle = p.hair;
  hairShape(ctx, p.hairStyle);
  ctx.fill();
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
    ctx.strokeStyle = '#14181c';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(140, 118, 74, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.fillStyle = '#14181c';
    ellipse(ctx, 70, 132, 10, 16);
    ctx.fill();
    ellipse(ctx, 210, 132, 10, 16);
    ctx.fill();
    ctx.fillRect(200, 140, 4, 28);
    ctx.fillRect(196, 166, 16, 8);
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

function drawPerson(ctx, id) {
  const p = CAST[id] || CAST.ruby;
  ctx.clearRect(0, 0, 280, 340);
  glow(ctx, p.glow);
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
  prop(ctx, p);
  if (p.cloth === 'hoodie') {
    ctx.strokeStyle = '#1a2330';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(140, 150, 78, Math.PI * 0.15, Math.PI * 0.85, true);
    ctx.stroke();
  }
}

function sheetFor(id) {
  const key = CAST[id] ? id : 'ruby';
  let sheet = cache.get(key);
  if (sheet) return sheet;
  sheet = document.createElement('canvas');
  sheet.width = 560;
  sheet.height = 680;
  const g = sheet.getContext('2d');
  g.scale(2, 2);
  drawPerson(g, key);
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
export function paintPortrait(ctx, id, x, y, w, h) {
  const sheet = sheetFor(id);
  ctx.drawImage(sheet, x, y, w, h);
}

export const PORTRAIT_IDS = Object.keys(CAST);
