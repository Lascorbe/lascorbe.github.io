import { maps, nearby, TILE } from './world.js';
import { moves } from './battle.js';
import { drawPixelText, pixelTextWidth } from './pixel-font.js';

// Every shape and sprite is drawn here from scratch. Four inks, no image assets.
export const inks = ['#e3edb3', '#abc57c', '#607e4d', '#263e32'];
const dayInks = [...inks], nightInks = ['#b4c4c4', '#74899a', '#42536c', '#202b43'];
let ctx;
const box = (x, y, w, h, c = 3) => { ctx.fillStyle = inks[c]; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
const outline = (x, y, w, h, c = 3, fill = 0) => { box(x, y, w, h, c); box(x + 1, y + 1, w - 2, h - 2, fill); };
function sprite(rows, x, y, flip = false) {
  rows.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') box(x + (flip ? row.length - i - 1 : i), y + j, 1, 1, Number(c)); }));
}

function plant(x, y) {
  box(x + 4, y + 12, 9, 2, 2); box(x + 5, y + 14, 7, 3, 3); box(x + 6, y + 14, 5, 2, 1);
  sprite(['...33....', '..3223...', '...323.3.', '.33323323', '32223223.', '.332223..', '...33....', '...3.....'], x + 4, y + 3);
}

function books(x, y, w, h) {
  outline(x, y, w, h, 3, 2);
  for (let shelf = 2; shelf < h - 3; shelf += 12) {
    box(x + 2, y + shelf, w - 4, 9, 3);
    for (let i = 3; i < w - 5; i += 5) {
      box(x + i, y + shelf + 1 + (i % 3), 3, 7 - (i % 3), i % 2);
      box(x + i, y + shelf + 4, 3, 1, 2);
    }
    box(x + 1, y + shelf + 10, w - 2, 1, 0);
  }
  box(x + 2, y + h - 1, 3, 3, 3); box(x + w - 5, y + h - 1, 3, 3, 3);
}

function art(o, t) {
  const x = o.x * TILE, y = o.y * TILE, w = o.w * TILE, h = o.h * TILE;
  box(x + 3, y + h, w - 1, 3, 2);
  switch (o.kind) {
    case 'bed':
      outline(x + 1, y, w - 2, h, 3, 1);
      box(x + 3, y + 2, w - 6, 5, 2); outline(x + 5, y + 9, w - 10, 17, 3, 0);
      box(x + 8, y + 12, w - 16, 1, 1); box(x + 3, y + 29, w - 6, h - 32, 2);
      for (let j = 32; j < h - 6; j += 9) { box(x + 5, y + j, w - 10, 1, 1); box(x + 7, y + j + 2, 2, 2, 1); }
      box(x + 5, y + h - 5, w - 10, 2, 3);
      // A backpack at the foot of the bed.
      outline(x + 12, y + 49, 21, 23, 3, 1); outline(x + 18, y + 45, 9, 5, 3, 0);
      outline(x + 16, y + 60, 13, 9, 3, 2); box(x + 22, y + 59, 2, 4, 0);
      break;
    case 'desk':
      outline(x, y + 15, w, 13, 3, 1); box(x + 3, y + 28, 4, 4); box(x + w - 7, y + 28, 4, 4);
      outline(x + 8, y, 24, 18, 3, 1); outline(x + 11, y + 3, 18, 11, 3, 2);
      box(x + 14, y + 6, 7, 1, 0); box(x + 14, y + 9, 11, 1, 1); box(x + 17, y + 18, 6, 2);
      outline(x + 10, y + 21, 21, 5, 3, 0); box(x + 13, y + 23, 14, 1, 2);
      outline(x + 36, y + 14, 7, 8, 3, 0); box(x + 43, y + 16, 2, 4);
      break;
    case 'board':
      outline(x, y, w, h, 3, 2); outline(x + 2, y + 2, w - 4, h - 4, 0, 1);
      [[6, 4, 9, 8], [19, 3, 10, 10], [33, 5, 8, 7]].forEach(([a, b, c, d]) => { box(x + a, y + b, c, d, 0); box(x + a + 2, y + b, 2, 2, 3); box(x + a + 2, y + b + 4, c - 4, 1, 2); });
      break;
    case 'books': books(x, y, w, h); break;
    case 'vinyl':
      outline(x, y + 13, w, h - 13, 3, 2); outline(x + 2, y + 2, w - 4, 21, 3, 1);
      ctx.fillStyle = inks[3]; ctx.beginPath(); ctx.arc(x + 18, y + 12, 9, 0, Math.PI * 2); ctx.fill();
      box(x + 16, y + 10, 4, 4, 0); box(x + 18 + (Math.floor(t / 200) % 2 ? 5 : -5), y + 12, 2, 1, 1);
      box(x + 36, y + 5, 2, 12, 3); box(x + 29, y + 16, 8, 2, 3); box(x + 37, y + 25, 4, 3, 0); break;
    case 'climbing':
      outline(x + 3, y + 2, 13, 25, 3, 1); outline(x + 17, y + 4, 12, 25, 3, 2);
      [8, 14, 20].forEach(a => { box(x + 6, y + a, 7, 2, 3); box(x + 19, y + a + 2, 7, 2, 0); }); break;
    case 'cactus': cactus(x, y); break;
    case 'radio':
      outline(x, y + 5, w, 11, 3, 1); box(x + 3, y - 2, 1, 7); box(x + 4, y - 3, 9, 1);
      outline(x + 3, y + 8, 9, 5, 3, 2); outline(x + 16, y + 8, 12, 5, 3, 0);
      box(x + 20 + Math.floor(t / 500) % 4, y + 9, 1, 3, 2); break;
    case 'plant': plant(x, y - 2); break;
    case 'kitchen':
      outline(x, y + 4, w, h - 4, 3, 1); box(x + 1, y + 16, w - 2, 2, 3);
      for (let a = 3; a < w - 14; a += 19) { outline(x + a, y + 20, 16, 10, 3, 0); box(x + a + 10, y + 23, 2, 2); }
      outline(x + 4, y + 7, 23, 8, 3, 2); box(x + 14, y + 1, 2, 8); box(x + 10, y, 5, 2);
      outline(x + 34, y + 1, 16, 13, 3, 2); box(x + 38, y + 4, 7, 6, 0); box(x + 40, y + 12, 6, 3, 0);
      outline(x + 62, y + 7, 8, 7, 3, 0); break;
    case 'table':
      outline(x + 6, y + 3, w - 12, h - 9, 3, 1); box(x + 10, y + h - 6, 3, 6); box(x + w - 13, y + h - 6, 3, 6);
      outline(x + 15, y + 11, 13, 10, 3, 0); box(x + 19, y + 14, 5, 4, 1);
      outline(x + 35, y + 15, 12, 8, 3, 0); box(x + 37, y + 17, 8, 1, 2);
      [0, w - 6].forEach(a => { outline(x + a, y + 12, 6, 20, 3, 2); }); break;
    case 'sofa':
      outline(x + 3, y, w - 6, h - 3, 3, 2); outline(x + 6, y + 3, w - 12, 13, 3, 1);
      outline(x, y + 13, 8, 17, 3, 1); outline(x + w - 8, y + 13, 8, 17, 3, 1);
      outline(x + 9, y + 17, 22, 11, 3, 1); outline(x + 33, y + 17, 22, 11, 3, 1); break;
    case 'tv':
      outline(x + 2, y + 25, w - 4, 7, 3, 1); outline(x + 5, y, w - 10, 26, 3, 2);
      outline(x + 8, y + 3, w - 16, 18, 3, 0); box(x + 13, y + 8, 20, 2, 1); box(x + 13, y + 12, 13, 2, 2);
      box(x + 12, y + 23, 2, 1, 0); box(x + 17, y + 23, 2, 1, 0); break;
    case 'picture':
      outline(x, y, w, h, 3, 1); box(x + 3, y + 3, w - 6, h - 6, 0); box(x + 7, y + 8, 9, 5, 2); box(x + 16, y + 6, 9, 7, 1); box(x + 23, y + 4, 3, 3, 3); break;
    case 'npc': person(x, y, 'down', 0, true); break;
    case 'house':
      box(x + 3, y + 32, w - 6, h - 32, 3); box(x + 5, y + 35, w - 10, h - 36, 0);
      for (let j = 39; j < h; j += 8) box(x + 5, y + j, w - 10, 1, 1);
      for (let j = 0; j < 36; j += 4) { box(x + 16 - j / 2, y + j, w - 32 + j, 4, 3); box(x + 18 - j / 2, y + j + 1, w - 36 + j, 2, j % 8 ? 1 : 2); }
      box(x + w - 25, y - 4, 10, 19, 3); box(x + w - 23, y - 2, 6, 15, 2);
      [16, 78].forEach(a => { outline(x + a, y + 51, 19, 23, 3, 1); box(x + a + 9, y + 52, 1, 20); box(x + a + 1, y + 62, 17, 1); });
      outline(x + 47, y + 64, 18, 32, 3, 2); box(x + 49, y + 66, 14, 30, 3); box(x + 50, y + 67, 10, 28, 1); box(x + 58, y + 82, 2, 2, 3);
      break;
    case 'sign':
      box(x + 5, y + 7, 3, 13); box(x + w - 8, y + 7, 3, 13);
      outline(x, y, w, h - 2, 3, 1); box(x + 4, y + 4, w - 8, 2, 3); box(x + 7, y + 8, w - 14, 1, 2); break;
    case 'pond':
      box(x + 6, y, w - 12, h, 3); box(x, y + 6, w, h - 12, 3); box(x + 3, y + 7, w - 6, h - 14, 2); box(x + 7, y + 3, w - 14, h - 6, 2);
      for (let j = 9; j < h - 5; j += 11) for (let i = 9; i < w - 8; i += 19) { box(x + i + Math.floor(t / 800 + j) % 3, y + j, 7, 1, 1); box(x + i + 2, y + j + 1, 3, 1, 1); }
      break;
    case 'flowers':
      for (let a = 1; a < w; a += 13) for (let b = 2; b < h; b += 14) { box(x + a + 2, y + b + 5, 1, 5, 3); box(x + a, y + b + 1, 5, 3, 0); box(x + a + 1, y + b, 3, 5, 0); box(x + a + 2, y + b + 2, 1, 1, 3); } break;
  }
}

function cactus(x, y) {
  outline(x + 11, y, 11, 30, 3, 1); box(x + 13, y - 2, 7, 3, 3);
  outline(x + 1, y + 8, 7, 13, 3, 1); box(x + 6, y + 17, 8, 5, 3); box(x + 7, y + 18, 7, 2, 1);
  outline(x + 25, y + 4, 6, 13, 3, 1); box(x + 20, y + 13, 8, 5, 3); box(x + 21, y + 14, 6, 2, 1);
  box(x + 13, y + 8, 2, 2); box(x + 18, y + 8, 2, 2); box(x + 15, y + 13, 3, 1);
  [[10,5],[21,20],[10,25],[22,7]].forEach(([a,b]) => box(x + a, y + b, 2, 1, 3));
}

function dog(x, y, t, happy) {
  box(x + 1, y + 14, 15, 2, 2);
  sprite(['.33......33.....', '.3233333323.....', '.3221111223.....', '.3301001033.....', '..31133113......', '...311113.......', '...333333....3..', '..322222233.33..', '..32111112333...', '..321111123.....', '...33..33.......', '...33..33.......'], x, y + 1);
  box(x + 14, y + 7 - Math.floor(t / 180) % 2, 2, 4, 3);
  if (happy) sprite(['.33.33.', '3333333', '3333333', '.33333.', '..333..', '...3...'], x + 4, y - 10);
}

function cat(pet, time, reduceMotion) {
  let x = pet.x * TILE, y = pet.y * TILE, turn = 0;
  const action = pet.action;
  const p = action?.kind === 'backflip' ? Math.min(1, (time - action.started) / (reduceMotion ? 550 : 1100)) : 0;
  if (action?.kind === 'backflip' && !reduceMotion) {
    const reach = p < .55 ? 0 : p < .72 ? (p - .55) / .17 : (1 - p) / .28;
    x += (action.player.x - pet.x) * TILE * reach;
    y += (action.player.y - pet.y) * TILE * reach - Math.sin(Math.PI * Math.min(1, p / .55)) * 19;
    // Quarter-turn poses keep the original sprite crisp during the flip.
    turn = -Math.floor(Math.min(1, p / .55) * 4) * Math.PI / 2;
  } else if (action?.kind === 'run' && !reduceMotion) {
    y -= Math.floor(time / 90) % 2;
    box(x - 4, y + 7, 4, 1, 2); box(x - 6, y + 10, 5, 1, 2);
  }
  ctx.save(); ctx.translate(Math.round(x) + 8, Math.round(y) + 9); ctx.rotate(turn);
  sprite(['.3....3.', '.33..33.', '.322223.', '.303303.', '.322223.', '..3333..', '..3223.3', '.3222233', '.333333.'], -5, -5);
  ctx.restore();
  if (action?.kind === 'backflip' && (reduceMotion || p > .55)) {
    const dx = Math.sign(action.player.x - pet.x), dy = Math.sign(action.player.y - pet.y);
    outline(x + 6 + dx * 7, y + 7 + dy * 7, 5, 4, 3, 0);
  }
}

function catImpact(impact) {
  const x = impact.x * TILE + 8, y = impact.y * TILE + 5;
  box(x - 8, y - 1, 17, 3, 0); box(x - 1, y - 8, 3, 17, 0);
  box(x - 5, y - 1, 11, 3, 3); box(x - 1, y - 5, 3, 11, 3);
  text('BONK!', Math.max(20, Math.min(252, x - 20)), y - 19, 8);
}

function text(value, x, y, size = 10, color = 3) {
  drawPixelText(ctx, value, x, y, size, inks[color]);
}

function centeredText(value, y, size = 10, color = 3) {
  text(value, Math.round((320 - pixelTextWidth(value, size)) / 2), y, size, color);
}

function wrapped(value, x, y, max = 35) {
  const words = value.split(' '); let line = '', row = 0;
  for (const word of words) {
    if ((line + word).length > max && line) { text(line, x, y + row++ * 15); line = ''; }
    line += `${word} `;
  }
  text(line, x, y + row * 15);
}

const logo = {
  L:['10000','10000','10000','10000','10000','10000','11111'], A:['01110','10001','10001','11111','10001','10001','10001'],
  S:['01111','10000','10000','01110','00001','00001','11110'], C:['01111','10000','10000','10000','10000','10000','01111'],
  O:['01110','10001','10001','10001','10001','10001','01110'], R:['11110','10001','10001','11110','10100','10010','10001'],
  B:['11110','10001','10001','11110','10001','10001','11110'], E:['11111','10000','10000','11110','10000','10000','11111']
};
function bootScreen(state, time, reduceMotion) {
  box(0, 0, 320, 256, 0);
  const progress = state.boot.phase === 'waiting' ? 0 : Math.min(1, (time - state.boot.started) / 1000);
  const y = state.boot.phase === 'waiting' || reduceMotion ? 101 : -24 + 125 * progress;
  [...'LASCORBE'].forEach((letter, i) => logo[letter].forEach((row, j) => [...row].forEach((bit, k) => { if (bit === '1') box(65 + i * 24 + k * 3, y + j * 3, 3, 3); })));
  centeredText('POCKET WORLD', 139, 10, 2);
  if (state.boot.phase === 'waiting') { centeredText('A / ENTER TO POWER ON', 191, 10); centeredText('SOUND IS OPTIONAL', 211, 9, 2); }
}

function battleScreen(b, time, reduceMotion) {
  if (b.phase === 'wipe') {
    const progress = Math.min(1, (time - b.started) / 650);
    if (reduceMotion) { box(0, 0, 320, 256, 3); return; }
    for (let y = 0; y < 256; y += 16) { const w = Math.min(320, progress * 500 - y / 3); if (w > 0) box((y / 16) % 2 ? 320 - w : 0, y, w, 16, 3); }
    return;
  }
  box(0, 0, 320, 256, b.phase === 'blackout' ? 3 : 0);
  if (b.phase === 'blackout') { centeredText('Luis blacked out.', 103, 20, 0); centeredText('A / ENTER: WAKE UP IN BED', 143, 10, 0); return; }
  text('WILD CACTUS', 17, 22, 12); text('Lv. 99', 116, 24, 9);
  text('HP', 18, 41, 9); outline(35, 41, 103, 7, 3, 0); box(37, 43, Math.round(b.cactusHP * .99), 3, 2);
  text('100 / 100', 76, 54, 9);
  ctx.save(); ctx.translate(214, 39); ctx.scale(2, 2); cactus(0, 0); ctx.restore();
  box(193, 101, 90, 3, 1); box(24, 166, 83, 3, 1);
  ctx.save(); ctx.translate(45, 125); ctx.scale(2.5, 2.5); person(0, 0, 'up', 0); ctx.restore();
  text('LUIS', 170, 116, 12); text('Lv. optimistic', 206, 118, 9);
  text('HP', 176, 135, 9); outline(196, 135, 103, 7, 3, 0); box(198, 137, Math.round(b.hp * .99), 3, b.hp < 40 ? 3 : 2);
  text(`${b.hp} / 100`, 248, 148, 9);
  outline(7, 181, 306, 68, 3, 0);
  if (b.phase === 'select') {
    moves.forEach((m, i) => { const x = 20 + (i % 2) * 146, y = 194 + Math.floor(i / 2) * 25; text(`${i === b.selected ? '>' : ' '} ${m.name}`, x, y, 10); });
  } else { wrapped(b.text, 20, 194); text('A >', 277, 231, 9, 2); }
}

function person(x, y, facing, frame, npc = false) {
  const bounce = frame % 2;
  box(x + 3, y + 14, 11, 3, 2);
  sprite([
    '....333333......', '...33333333.....', '..3333333333....', '..3322222233....',
    '..3222222223....', '..3202220223....', '...22222222.....', '....223322......',
    '...33333333.....', '..3311111133....', '..2311111132....', '..2211111122....',
    '...33333333.....', '....33..33......', '....33..33......', '...333..333.....'
  ], x + (facing === 'left' ? -1 : 0), y - 2 - bounce, facing === 'left');
  if (facing === 'up') { box(x + 3, y + 2 - bounce, 9, 4, 3); box(x + 5, y + 8 - bounce, 6, 5, npc ? 2 : 0); box(x + 6, y + 9 - bounce, 4, 2, 2); }
  if (facing === 'left' || facing === 'right') box(x + (facing === 'left' ? 9 : 3), y + 3 - bounce, 3, 3, 3);
}

function tree(x, y) {
  box(x + 6, y + 13, 5, 4, 3);
  sprite(['.....333333.....', '...3322222233...', '..322211112223..', '.32211001112223.', '.32110000111223.', '3221100001112223', '3221110011122223', '.32221111122223.', '..332222222233..', '.32233333333223.', '3222111111112223', '3221100001112223', '.32211111112223.', '..333333333333..'], x, y);
}

function interior(mapId) {
  box(0, 0, 320, 256, 3);
  box(16, 16, 288, 224, 0);
  for (let y = 48; y < 240; y += 16) for (let x = 16; x < 304; x += 16) {
    box(x, y, 16, 16, ((x / 16 + y / 16) % 2 === 0) ? 0 : 1);
    box(x, y + 15, 16, 1, 1); box(x + ((y / 16) % 2 ? 3 : 11), y + 6, 3, 1, 1);
  }
  box(16, 16, 288, 32, 1);
  for (let x = 17; x < 303; x += 8) box(x, 17, 1, 28, 0);
  box(16, 44, 288, 4, 3); box(16, 42, 288, 2, 2);
  box(16, 48, 3, 192, 2); box(301, 48, 3, 192, 2); box(16, 238, 288, 2, 2);
  // Window, curtains, and sunlight.
  outline(108, 20, 29, 23, 3, 0); box(121, 21, 2, 20, 3); box(109, 30, 26, 2, 3);
  box(104, 18, 5, 27, 2); box(136, 18, 5, 27, 2); box(105, 19, 2, 23, 1); box(137, 19, 2, 23, 1);
  const ry = mapId === 'bedroom' ? 99 : 171;
  outline(110, ry, 100, 65, 3, 1); outline(113, ry + 3, 94, 59, 0, 1);
  for (let j = 8; j < 58; j += 7) { box(118, ry + j, 5, 2, 2); box(197, ry + j, 5, 2, 2); }
  if (mapId === 'bedroom') {
    outline(270, 190, 20, 35, 3, 0);
    for (let j = 0; j < 4; j++) { box(273 + j * 3, 194 + j * 6, 14 - j * 3, 3, 2); box(273 + j * 3, 197 + j * 6, 14 - j * 3, 1, 3); }
  } else {
    outline(270, 57, 20, 25, 3, 0);
    for (let j = 0; j < 4; j++) box(273, 60 + j * 5, 14, 2, 2);
    box(143, 237, 34, 19, 3); box(145, 237, 30, 19, 1);
    box(148, 240, 24, 3, 2); box(148, 247, 24, 3, 2);
  }
}

function outdoors(t) {
  box(0, 0, 320, 256, 1);
  for (let y = 0; y < 256; y += 8) for (let x = 0; x < 320; x += 8) {
    if ((x * 7 + y * 13) % 47 < 9) { box(x + 2, y + 3, 1, 2, 2); box(x + 4, y + 2, 1, 2, 2); }
  }
  box(136, 120, 48, 136, 0); box(32, 176, 256, 32, 0);
  for (let y = 131; y < 256; y += 11) box(138 + (y % 7) * 5, y, 2, 1, 1);
  for (let x = 0; x < 320; x += 16) { tree(x, 0); tree(x, 16); }
  for (let y = 32; y < 256; y += 16) { tree(0, y); tree(304, y); }
  for (let x = 16; x < 304; x += 16) { tree(x, 240); }
  // Low garden fence.
  for (let x = 30; x < 108; x += 13) { box(x, 127, 5, 18, 3); box(x + 1, 128, 3, 15, 0); }
  box(30, 132, 78, 3, 3); box(31, 132, 76, 1, 0);
  for (let x = 222; x < 290; x += 13) { box(x, 61, 5, 28, 3); box(x + 1, 62, 3, 25, 0); }
  box(222, 70, 68, 3, 3); box(223, 70, 66, 1, 0);
  plant(250, 99);
  if (Math.floor(t / 2000) % 2) { box(269, 44, 2, 1, 0); box(274, 41, 2, 1, 0); }
}

export function render(canvas, state, time, stepAt, reduceMotion = false) {
  ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const t = reduceMotion ? 0 : time;
  const night = state.map === 'town' ? (reduceMotion ? (new Date().getHours() >= 20 || new Date().getHours() < 7 ? 1 : 0) : (1 - Math.cos(time * Math.PI * 2 / 120000)) / 2) : 0;
  inks.splice(0, 4, ...dayInks.map((color, i) => '#' + [1,3,5].map(p => Math.round(parseInt(color.slice(p,p+2),16) * (1-night) + parseInt(nightInks[i].slice(p,p+2),16) * night).toString(16).padStart(2,'0')).join('')));
  if (state.boot) { bootScreen(state, time, reduceMotion); return; }
  if (maps[state.map].inside) interior(state.map); else outdoors(t);
  maps[state.map].objects.forEach(o => art(o, t));
  if (state.cat.map === state.map && state.cat.action?.kind !== 'backflip') cat(state.cat, time, reduceMotion);
  if (state.map === 'town') {
    dog(state.dog.x * TILE, state.dog.y * TILE, t, state.dog.reactionUntil > time);
    if (night > .6) for (let i = 0; i < 9; i++) {
      const x = 32 + (i * 37 + Math.sin(t / 1300 + i) * 9) % 255, y = 120 + (i * 17 + Math.cos(t / 1700 + i) * 7) % 108;
      if (reduceMotion || Math.sin(t / 500 + i) > -.2) box(x, y, 2, 2, 0);
    }
    outline(237, 20, 68, 15, 3, 0); text(night > .6 ? 'NIGHT' : night > .25 ? 'DUSK' : 'DAY', 253, 23, 8);
  }
  const frame = !reduceMotion && time - stepAt < 120 ? state.steps % 2 : 0;
  person(state.x * TILE, state.y * TILE, state.facing, frame);
  if (state.cat.map === state.map && state.cat.action?.kind === 'backflip') cat(state.cat, time, reduceMotion);
  if (state.cat.impact?.map === state.map && state.cat.impact.until > time) catImpact(state.cat.impact);
  if (state.losses) {
    const score = `CACTUS ${state.losses} - LUIS 0`;
    outline(17, 20, pixelTextWidth(score) + 8, 15, 3, 0); text(score, 21, 23, 7);
  }
  const target = nearby(state);
  if (target && !(target.entry === 'dog' && state.dog.reactionUntil > time)) {
    const x = target.x * TILE + target.w * 8 - 3;
    const y = target.y * TILE - 11 - (reduceMotion ? 0 : Math.floor(time / 450) % 2);
    outline(x - 3, y - 2, 13, 12, 3, 0); box(x + 3, y + 9, 2, 2, 3);
    box(x + 2, y + 1, 2, 4, 3); box(x + 2, y + 6, 2, 1, 3);
  }
  if (state.battle) battleScreen(state.battle, time, reduceMotion);
}
