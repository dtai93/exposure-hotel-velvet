/** Outfit presets. One record per person the roster can resolve. */

export const CHARACTER_LOOKS = {
  ruby: { skin: '#f2c4a4', hair: '#1a120e', hairStyle: 'bob', top: '#f2b938', shade: '#a86a12', legs: '#3a312c', shoes: '#221c18', scarf: '#e82c4a', camera: true, belt: true },
  'ruby-uniform': { skin: '#f2c4a4', hair: '#1a120e', hairStyle: 'bob', top: '#d42c44', shade: '#8a1428', legs: '#3a1822', shoes: '#1a1012', apron: true, towels: true, scarf: '#e82c4a', scarfShort: true, camera: true, collar: '#f7f4ee' },
  security: { skin: '#e8b48e', hair: '#1a140e', hairStyle: 'short', top: '#2855c8', shade: '#16348a', legs: '#1a2450', shoes: '#0c0e14', cap: '#f2c14a', flashlight: true, beam: 86, badge: true, radio: true, collar: '#f7f4ee', varied: true },
  marge: { skin: '#d8b098', hair: '#b7bcc4', hairStyle: 'crew', top: '#2855c8', shade: '#16348a', legs: '#1a2450', shoes: '#101216', flashlight: true, beam: 96, radio: true, collar: '#f4f1ea', scale: 1.06 },
  moose: { skin: '#c89878', hair: '#1a120e', hairStyle: 'crop', top: '#1a1a1e', shade: '#0c0c10', legs: '#121214', shoes: '#0a0a0c', shirt: '#f4f1ea', sunglasses: true, earpiece: true, scale: 1.24, broad: true, tie: '#6a1c28' },
  mouse: { skin: '#f0c8a8', hair: '#24180e', hairStyle: 'crop', top: '#1a1a1e', shade: '#0c0c10', legs: '#121214', shoes: '#0a0a0c', shirt: '#f4f1ea', sunglasses: true, earpiece: true, scale: 0.74, tie: '#6a1c28' },
  gus: { skin: '#e0b090', hair: '#3a342c', hairStyle: 'short', top: '#2855c8', shade: '#16348a', legs: '#1a2450', shoes: '#0c0e14', cap: '#f2c14a', paper: true, badge: true, collar: '#f7f4ee' },
  richard: { skin: '#f0c09a', hair: '#f0c04a', hairStyle: 'swoop', top: '#fff6e4', shade: '#e4d2a8', legs: '#f7f1e4', shoes: '#c4a15a', shirt: '#ffffff', tie: '#f0c14a', watch: true, pocket: '#f0c14a' },
  'richard-swim': { skin: '#f0b888', hair: '#f0c04a', hairStyle: 'swoop', top: '#f0b888', shade: '#c88860', legs: '#16386a', shoes: '#f0b888', swim: true, bare: true },
  countess: { skin: '#f6d0b4', hair: '#1a1010', hairStyle: 'hidden', top: '#d01230', shade: '#7a0a1c', legs: '#d01230', shoes: '#2a1216', gloves: '#1a1012', hat: 'huge', flare: true, clutch: true, heels: true },
  'countess-swim': { skin: '#f6d0b4', hair: '#1a1010', hairStyle: 'hidden', top: '#e01840', shade: '#a01030', legs: '#e01840', shoes: '#f6d0b4', hat: 'huge', swim: true, bare: true },
  'countess-robe': { skin: '#f6d0b4', hair: '#6a3a28', hairStyle: 'updo', top: '#f3d5dc', shade: '#d8a8b4', legs: '#f3d5dc', shoes: '#c45a68', hat: 'small', robe: true, heels: true },
  victoria: { skin: '#f4d2bc', hair: '#e4d2b8', hairStyle: 'updo', top: '#e6e9f0', shade: '#b4bac6', legs: '#d5dae2', shoes: '#c8ccd4', fur: true, flare: true, heels: true },
  nico: { skin: '#e0b090', hair: '#1a140e', hairStyle: 'slick', top: '#3a2a22', shade: '#241810', legs: '#1c1816', shoes: '#14110e', sunglasses: true, snack: true },
  staff: { skin: '#e8b898', hair: '#2a1c14', hairStyle: 'short', top: '#fff6e4', shade: '#e4d2a8', legs: '#1c1c22', shoes: '#141418', vest: '#d42c44', shirt: '#ffffff', bow: true, varied: true },
  chef: { skin: '#f0c0a0', hair: '#f7f7f4', hairStyle: 'toque', top: '#f7f7f4', shade: '#d0d0c8', legs: '#eceae4', shoes: '#2a2a2e', neckerchief: '#c42838' },
  maid: { skin: '#f0c4a8', hair: '#3a2418', hairStyle: 'bun', top: '#8d929c', shade: '#5c616b', legs: '#6a6e78', shoes: '#2a2c30', apron: true, cap: '#f7f4ee', varied: true, hairStyles: ['bun', 'bob', 'updo'] },
  pierre: { skin: '#e8b48e', hair: '#2a1c12', hairStyle: 'short', top: '#d42c44', shade: '#8a1428', legs: '#2a1218', shoes: '#140c0e', pillbox: true, buttons: true, collar: '#f7f4ee' },
  brenda: { skin: '#f6d0b8', hair: '#c9842f', hairStyle: 'updo', top: '#fbfbf8', shade: '#e0dcd4', legs: '#fbfbf8', shoes: '#f4f1ea', gown: 'huge', veil: true, heels: true, bouquet: true },
  hollis: { skin: '#e8c0a4', hair: '#c8c4bc', hairStyle: 'bald', top: '#d5e2ee', shade: '#a8b8c8', legs: '#d5e2ee', shoes: '#6a5040', robe: true, oneSlipper: true },
  bachelorette: { skin: '#f4c8b0', hair: '#f0c878', hairStyle: 'updo', top: '#e23b78', shade: '#8a1848', legs: '#e23b78', shoes: '#f4c8b0', sash: true, sleeveless: true, sandals: true, varied: true, hairStyles: ['updo', 'bob', 'bun', 'swoop'] },
  pianist: { skin: '#e0b090', hair: '#1a140e', hairStyle: 'short', top: '#16161a', shade: '#0c0c10', legs: '#141416', shoes: '#0c0c0e', shirt: '#f7f4ee', bow: true },
  bartender: { skin: '#e8b898', hair: '#24180e', hairStyle: 'short', top: '#f6f3ec', shade: '#ddd4c6', legs: '#1a1a1e', shoes: '#121214', vest: '#1c1c22', shirt: '#ffffff', bow: true, tray: true },
  butler: { skin: '#e8d0b8', hair: '#d8d4cc', hairStyle: 'crop', top: '#1a1a1e', shade: '#0e0e12', legs: '#16161a', shoes: '#0e0e10', shirt: '#f7f4ee', gloves: '#f7f4ee', bow: true },
};

const SKINS = ['#f3c6a6', '#e2aa84', '#c68660', '#8d5a3c', '#f6d0b4', '#a86b4a', '#d7a07a'];
const HAIRS = ['#1c140f', '#3a2418', '#6b3a22', '#c9a15a', '#2c2428', '#4a2c22', '#d8d0c8', '#243044'];

export function mixHex(hex, toward, t) {
  const a = parseInt(String(hex).slice(1), 16);
  const b = parseInt(toward.slice(1), 16);
  const channel = (shift) => {
    const from = (a >> shift) & 255;
    const to = (b >> shift) & 255;
    return Math.max(0, Math.min(255, Math.round(from + (to - from) * t)));
  };
  const r = channel(16);
  const g = channel(8);
  const bl = channel(0);
  return `#${((r << 16) | (g << 8) | bl).toString(16).padStart(6, '0')}`;
}

export function shadeHex(hex, t) {
  return mixHex(hex, '#140c10', t);
}

export function tintHex(hex, t) {
  return mixHex(hex, '#fff6ea', t);
}

function hashId(id) {
  let h = 2166136261;
  const text = String(id || '');
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Dress override, then a stable skin/hair variant for repeated roles. */
export function resolveAppearance(look, actor) {
  const next = { ...look };
  if (actor?.dress) {
    next.top = actor.dress;
    next.legs = actor.dress;
    next.shade = shadeHex(actor.dress, 0.42);
  }
  if (!next.varied || !actor?.id) return next;
  const n = hashId(actor.id);
  next.skin = SKINS[n % SKINS.length];
  next.hair = HAIRS[(n >>> 4) % HAIRS.length];
  if (next.hairStyles) next.hairStyle = next.hairStyles[n % next.hairStyles.length];
  return next;
}

/** How far above the feet-center the overhead icon should sit, in local px. */
export function crownLift(look) {
  if (look.hat === 'huge') return 32;
  if (look.hairStyle === 'toque') return 30;
  if (look.gown === 'huge') return 27;
  if (look.cap || look.pillbox) return 24;
  return 22;
}
