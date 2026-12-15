import test from 'node:test';
import assert from 'node:assert/strict';
import { drawPixelText } from '../pixel-font.js';

// Simulate nearest-neighbor shrinking at every alignment: the original thin
// left stroke of 8 disappeared at some alignments, making it identical to 3.
function shrinkDigit(digit, x, y, width) {
  const source = Array.from({ length: 32 }, () => new Uint8Array(32));
  drawPixelText({
    fillRect(left, top, w, h) {
      for (let j = top; j < top + h; j++) {
        for (let i = left; i < left + w; i++) source[j][i] = 1;
      }
    }
  }, digit, x, y, 10, '#000');
  const scale = width / 320;
  const pixels = [];
  for (let j = 0; j < Math.floor(32 * scale); j++) {
    for (let i = 0; i < Math.floor(32 * scale); i++) {
      pixels.push(source[Math.floor((j + .5) / scale)][Math.floor((i + .5) / scale)]);
    }
  }
  return pixels.join('');
}

test('48 HP cannot become 43 when the phone shrinks the canvas', () => {
  for (const width of [244, 266, 293]) {
    for (let x = 0; x < 16; x++) {
      for (let y = 0; y < 16; y++) {
        assert.notEqual(shrinkDigit('8', x, y, width), shrinkDigit('3', x, y, width),
          `8 and 3 must differ at canvas width ${width}, offset ${x},${y}`);
      }
    }
  }
});
