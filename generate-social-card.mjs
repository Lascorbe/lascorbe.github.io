// Regenerate the sharing image with: node generate-social-card.mjs
// No dependencies: reuse the game's original artwork and bitmap alphabet.
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { render } from './render.js';
import { createState } from './world.js';
import { drawPixelText } from './pixel-font.js';

const paper = '#f4f3e9', ink = '#263e32', muted = '#607e4d';
function surface(width, height) {
  const pixels = Buffer.alloc(width * height * 3);
  return {
    width, height, pixels, fillStyle: ink,
    fillRect(x, y, w, h) {
      const rgb = this.fillStyle.slice(1).match(/../g).map(c => parseInt(c, 16));
      const right = Math.min(width, Math.round(x + w)), bottom = Math.min(height, Math.round(y + h));
      for (let j = Math.max(0, Math.round(y)); j < bottom; j++) {
        for (let i = Math.max(0, Math.round(x)); i < right; i++) {
          pixels.set(rgb, (j * width + i) * 3);
        }
      }
    }
  };
}
const card = surface(1200, 630);
function box(x, y, w, h, color = ink) {
  card.fillStyle = color; card.fillRect(x, y, w, h);
}
function roundBox(x, y, w, h, radius, color) {
  for (let row = 0; row < h; row++) {
    const dy = Math.max(radius - row - .5, row + .5 - (h - radius), 0);
    const inset = dy ? Math.ceil(radius - Math.sqrt(radius * radius - dy * dy)) : 0;
    box(x + inset, y + row, w - inset * 2, 1, color);
  }
}
function text(value, x, y, size = 20, color = ink) {
  drawPixelText(card, value, x, y, size, color);
}
box(0, 0, 1200, 630, paper);

// The invitation, legible even when the card is reduced to a phone preview.
text('LUIS ASCORBE', 60, 58, 20);
box(60, 102, 464, 2, '#ced2bc');
text('A LITTLE', 60, 148, 60);
text('WORLD.', 60, 222, 80);
text('NOT QUITE A PORTFOLIO.', 60, 342, 20, muted);
text('A LITTLE PLACE TO EXPLORE.', 60, 378, 10, muted);
box(60, 432, 258, 56);
text('PRESS START >', 86, 451, 20, paper);
text('LASCORBE.COM', 60, 551, 20);
text('APPS. STORIES. ONE UNBEATABLE CACTUS.', 60, 589, 10, muted);

// A pocket console in the same inks and warm shell as the live website.
roundBox(606, 30, 546, 576, 24, '#ccd1bd');
roundBox(598, 22, 546, 576, 24, '#b4bba5');
roundBox(600, 24, 542, 572, 22, '#dedfd0');
text('POCKET WORLD', 624, 45, 10);
text('VOL. 01', 1062, 45, 10, muted);
roundBox(616, 72, 510, 426, 6, ink);
text("LUIS'S BEDROOM", 632, 82, 10, '#e3edb3');
text('01 / UPSTAIRS', 1000, 82, 10, '#abc57c');

// Render the real starting room, not a separate illustration to keep in sync.
const room = surface(320, 256);
const state = createState();
state.facing = 'down';
render({ getContext: () => room }, state, 0, 0, true);
for (let y = 0; y < 384; y++) {
  for (let x = 0; x < 480; x++) {
    const from = (Math.floor(y / 1.5) * 320 + Math.floor(x / 1.5)) * 3;
    const to = ((y + 102) * card.width + x + 632) * 3;
    room.pixels.copy(card.pixels, to, from, from + 3);
  }
}

// The familiar D-pad, A/B buttons, and tiny speaker slots.
roundBox(644, 516, 24, 68, 3, '#263e32');
roundBox(622, 538, 68, 24, 3, '#263e32');
box(648, 542, 16, 16, '#526447');
text('POCKET', 738, 536, 10, muted);
text('WORLD', 746, 554, 10, muted);
roundBox(986, 539, 40, 40, 20, ink);
roundBox(1048, 519, 40, 40, 20, ink);
roundBox(986, 535, 40, 40, 20, '#526447');
roundBox(1048, 515, 40, 40, 20, '#526447');
text('B', 1000, 546, 20, paper);
text('A', 1062, 526, 20, paper);
for (let i = 0; i < 4; i++) box(1099 + i * 7, 565 - i * 3, 3, 15, '#b4bba5');

// Encode an RGB PNG with built-in Node APIs, so regeneration needs no tooling.
function crc32(data) {
  let crc = 0xffffffff;
  for (const byte of data) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const name = Buffer.from(type), length = Buffer.alloc(4), crc = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  crc.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([length, name, data, crc]);
}
const header = Buffer.alloc(13);
header.writeUInt32BE(card.width); header.writeUInt32BE(card.height, 4);
header[8] = 8; header[9] = 2;
const rows = Buffer.alloc((card.width * 3 + 1) * card.height);
for (let y = 0; y < card.height; y++) {
  card.pixels.copy(rows, y * (card.width * 3 + 1) + 1, y * card.width * 3, (y + 1) * card.width * 3);
}
const output = fileURLToPath(new URL('./images/pocket-world-social.png', import.meta.url));
writeFileSync(output, Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header),
  chunk('IDAT', deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0))
]));
console.log(`Wrote ${output}`);
