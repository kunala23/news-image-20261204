// generate-image.mjs — draws entry.png for news-image-20261204 (Node 22, stdlib only).
// A 1024x1024 newspaper-style front page summing up Friday 4 December 2026 world news.
// Run: node generate-image.mjs   (writes entry.png next to this file)
// The six stories below were verified against real reporting published 4 Dec 2026
// (BBC/Euronews morning briefing, NYT via wire roundups, Reuters/AP wires):
//   1. Kyiv holds a day of mourning after Russian strikes killed 13+; Zelenskyy seeks interceptors.
//   2. Iran takes the US naval blockade to the UN Security Council; Tehran claims a tanker hit a mine.
//   3. Kim Jong Un returns to North Korea after a state visit to China and talks with Xi Jinping.
//   4. Edmundo Gonzalez returns to Venezuela after Maduro's removal; crowds demand elections.
//   5. Vucic's ruling party boycotts Serbia's 27 Dec presidential election; Student List leads.
//   6. Nvidia CEO Jensen Huang grilled by US senators over AI chips reaching China.
// Also today: Italy general strike; Gaia's most detailed Milky Way map; Brent crude $92.94.

import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const W = 1024;
const H = 1024;

// ---- 5x7 bitmap font: each glyph is 7 rows of 5 bits, '#' = on, '.' = off ----
const FONT = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.####'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['.###.', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  J: ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '#.#.#', '.#.#.'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  '0': ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
  '1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  '2': ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  '3': ['#####', '...#.', '..#..', '...#.', '....#', '#...#', '.###.'],
  '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  '6': ['..##.', '.#...', '#....', '####.', '#...#', '#...#', '.###.'],
  '7': ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  '9': ['.###.', '#...#', '#...#', '.####', '....#', '...#.', '.##..'],
  ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
  '.': ['.....', '.....', '.....', '.....', '.....', '.##..', '.##..'],
  ',': ['.....', '.....', '.....', '.....', '.....', '.##..', '.#...'],
  '-': ['.....', '.....', '.....', '#####', '.....', '.....', '.....'],
  "'": ['..#..', '..#..', '.#...', '.....', '.....', '.....', '.....'],
  '(': ['...#.', '..#..', '.#...', '.#...', '.#...', '..#..', '...#.'],
  ')': ['.#...', '..#..', '...#.', '...#.', '...#.', '..#..', '.#...'],
  '/': ['....#', '...#.', '...#.', '..#..', '.#...', '.#...', '#....'],
  '%': ['##..#', '##.#.', '...#.', '..#..', '.#...', '#.##.', '#..##'],
  '&': ['.##..', '#..#.', '#.#..', '.#...', '#.#.#', '#..#.', '.##.#'],
  '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'],
  '?': ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'],
  '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'],
  ':': ['.....', '.##..', '.##..', '.....', '.##..', '.##..', '.....'],
  ';': ['.....', '.##..', '.##..', '.....', '.##..', '.#...', '#....'],
  $: ['..#..', '.####', '#.#..', '.###.', '..#.#', '####.', '..#..'],
  '=': ['.....', '.....', '#####', '.....', '#####', '.....', '.....'],
  '"': ['.#.#.', '.#.#.', '.#.#.', '.....', '.....', '.....', '.....'],
  '>': ['#....', '.#...', '..#..', '...#.', '..#..', '.#...', '#....'],
  '<': ['....#', '...#.', '..#..', '.#...', '..#..', '...#.', '....#'],
  '*': ['.....', '.#.#.', '..#..', '#####', '..#..', '.#.#.', '.....'],
  _: ['.....', '.....', '.....', '.....', '.....', '.....', '#####'],
  '#': ['.#.#.', '.#.#.', '#####', '.#.#.', '#####', '.#.#.', '.#.#.'],
  '|': ['..#..', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  '@': ['.###.', '#...#', '#.###', '#.#.#', '#.##.', '#....', '.###.'],
};

// ---- canvas ----
const px = new Uint8Array(W * H * 3);
function rgb(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}
function setPix(x, y, c) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
}
function fillRect(x, y, w, h, c) {
  const col = typeof c === 'string' ? rgb(c) : c;
  for (let j = Math.max(0, y); j < Math.min(H, y + h); j++)
    for (let i = Math.max(0, x); i < Math.min(W, x + w); i++) setPix(i, j, col);
}
function fillCircle(cx, cy, r, c) {
  const col = typeof c === 'string' ? rgb(c) : c;
  for (let y = cy - r; y <= cy + r; y++)
    for (let x = cx - r; x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) setPix(x, y, col);
}
function ring(cx, cy, r, t, c) {
  const col = typeof c === 'string' ? rgb(c) : c;
  for (let y = cy - r - t; y <= cy + r + t; y++)
    for (let x = cx - r - t; x <= cx + r + t; x++) {
      const d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy));
      if (d >= r - t && d <= r) setPix(x, y, col);
    }
}
// Bresenham line, thickness t (square brush)
function line(x0, y0, x1, y1, t, c) {
  const col = typeof c === 'string' ? rgb(c) : c;
  const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx - dy, x = x0, y = y0;
  for (;;) {
    fillRect(x - Math.floor(t / 2), y - Math.floor(t / 2), t, t, col);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; x += sx; }
    if (e2 < dx) { err += dx; y += sy; }
  }
}
function fillTriangle(x0, y0, x1, y1, x2, y2, c) {
  const col = typeof c === 'string' ? rgb(c) : c;
  const minX = Math.min(x0, x1, x2), maxX = Math.max(x0, x1, x2);
  const minY = Math.min(y0, y1, y2), maxY = Math.max(y0, y1, y2);
  const d = (x0 - x2) * (y1 - y2) - (y0 - y2) * (x1 - x2);
  for (let y = minY; y <= maxY; y++)
    for (let x = minX; x <= maxX; x++) {
      const a = ((x - x2) * (y1 - y2) - (y - y2) * (x1 - x2)) / d;
      const b = ((x0 - x2) * (y - y2) - (y0 - y2) * (x - x2)) / d;
      const g = 1 - a - b;
      if (a >= 0 && b >= 0 && g >= 0) setPix(x, y, col);
    }
}

// ---- text: drawText(text, x, y, scale, color); returns width. wrapText splits lines. ----
function glyphWidth(scale) { return 6 * scale; }
function textWidth(text, scale) { return text.length * glyphWidth(scale) - scale; }
function drawText(text, x, y, scale, c) {
  const col = typeof c === 'string' ? rgb(c) : c;
  let cx = x;
  for (const ch of text.toUpperCase()) {
    const g = FONT[ch] || FONT['?'];
    for (let r = 0; r < 7; r++)
      for (let bit = 0; bit < 5; bit++)
        if (g[r][bit] === '#') fillRect(cx + bit * scale, y + r * scale, scale, scale, col);
    cx += glyphWidth(scale);
  }
  return cx - x - scale;
}
function wrapText(text, maxChars) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    if (!cur) { cur = w; continue; }
    if (cur.length + 1 + w.length <= maxChars) cur += ' ' + w;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}
function drawWrapped(text, x, y, scale, maxChars, color, lineH) {
  const lines = wrapText(text.toUpperCase(), maxChars);
  lines.forEach((ln, i) => drawText(ln, x, y + i * lineH, scale, color));
  return lines.length;
}

// ---- PNG encoder (zlib deflate, filter 0) ----
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, 'ascii'), data])), 8 + data.length);
  return out;
}
function encodePNG() {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---- palette ----
const PAPER = '#F5EFE3';
const INK = '#1B2A41';
const NAVY = '#16233A';
const GOLD = '#D9A441';
const CARD = '#FFFFFF';
const CARD_EDGE = '#D8D2C0';
const MUTED = '#5A6472';

// ---- icons: white pictograms drawn inside a coloured disc (cx, cy, r) ----
function iconCandle(cx, cy, r) {
  const s = r / 42;
  fillRect(Math.round(cx - 7 * s), Math.round(cy - 2 * s), Math.round(14 * s), Math.round(26 * s), '#FFFFFF');
  fillTriangle(Math.round(cx), Math.round(cy - 34 * s), Math.round(cx - 8 * s), Math.round(cy - 12 * s), Math.round(cx + 8 * s), Math.round(cy - 12 * s), '#FFFFFF');
  fillRect(Math.round(cx - 12 * s), Math.round(cy + 24 * s), Math.round(24 * s), Math.round(4 * s), '#FFFFFF');
}
function iconShip(cx, cy, r) {
  const s = r / 42;
  fillTriangle(Math.round(cx - 26 * s), Math.round(cy + 4 * s), Math.round(cx + 26 * s), Math.round(cy + 4 * s), Math.round(cx + 16 * s), Math.round(cy + 22 * s), '#FFFFFF');
  fillTriangle(Math.round(cx - 26 * s), Math.round(cy + 4 * s), Math.round(cx - 16 * s), Math.round(cy + 22 * s), Math.round(cx + 16 * s), Math.round(cy + 22 * s), '#FFFFFF');
  fillRect(Math.round(cx - 2 * s), Math.round(cy - 28 * s), Math.round(4 * s), Math.round(34 * s), '#FFFFFF');
  fillTriangle(Math.round(cx + 2 * s), Math.round(cy - 28 * s), Math.round(cx + 2 * s), Math.round(cy - 6 * s), Math.round(cx + 22 * s), Math.round(cy - 6 * s), '#FFFFFF');
  line(Math.round(cx - 30 * s), Math.round(cy + 30 * s), Math.round(cx + 30 * s), Math.round(cy + 30 * s), Math.round(3 * s), '#FFFFFF');
}
function iconTrain(cx, cy, r) {
  const s = r / 42;
  fillRect(Math.round(cx - 24 * s), Math.round(cy - 24 * s), Math.round(48 * s), Math.round(40 * s), '#FFFFFF');
  fillRect(Math.round(cx - 18 * s), Math.round(cy - 18 * s), Math.round(10 * s), Math.round(10 * s), NAVY);
  fillRect(Math.round(cx - 5 * s), Math.round(cy - 18 * s), Math.round(10 * s), Math.round(10 * s), NAVY);
  fillRect(Math.round(cx + 8 * s), Math.round(cy - 18 * s), Math.round(10 * s), Math.round(10 * s), NAVY);
  fillRect(Math.round(cx - 18 * s), Math.round(cy + 2 * s), Math.round(36 * s), Math.round(4 * s), NAVY);
  fillCircle(Math.round(cx - 12 * s), Math.round(cy + 22 * s), Math.round(6 * s), '#FFFFFF');
  fillCircle(Math.round(cx + 12 * s), Math.round(cy + 22 * s), Math.round(6 * s), '#FFFFFF');
  line(Math.round(cx - 30 * s), Math.round(cy + 30 * s), Math.round(cx + 30 * s), Math.round(cy + 30 * s), Math.round(3 * s), '#FFFFFF');
}
function iconFlag(cx, cy, r) {
  const s = r / 42;
  fillRect(Math.round(cx - 14 * s), Math.round(cy - 28 * s), Math.round(4 * s), Math.round(58 * s), '#FFFFFF');
  fillRect(Math.round(cx - 10 * s), Math.round(cy - 28 * s), Math.round(32 * s), Math.round(20 * s), '#FFFFFF');
  fillRect(Math.round(cx - 10 * s), Math.round(cy - 28 * s), Math.round(32 * s), Math.round(7 * s), GOLD);
  fillRect(Math.round(cx - 18 * s), Math.round(cy + 30 * s), Math.round(14 * s), Math.round(4 * s), '#FFFFFF');
}
function iconBallot(cx, cy, r) {
  const s = r / 42;
  fillRect(Math.round(cx - 22 * s), Math.round(cy - 2 * s), Math.round(44 * s), Math.round(28 * s), '#FFFFFF');
  fillRect(Math.round(cx - 8 * s), Math.round(cy - 8 * s), Math.round(16 * s), Math.round(4 * s), NAVY);
  fillRect(Math.round(cx - 8 * s), Math.round(cy - 26 * s), Math.round(16 * s), Math.round(16 * s), '#FFFFFF');
  line(Math.round(cx - 20 * s), Math.round(cy + 18 * s), Math.round(cx - 8 * s), Math.round(cy + 30 * s), Math.round(4 * s), GOLD);
  line(Math.round(cx - 8 * s), Math.round(cy + 30 * s), Math.round(cx + 16 * s), Math.round(cy + 2 * s), Math.round(4 * s), GOLD);
}
function iconChip(cx, cy, r) {
  const s = r / 42;
  fillRect(Math.round(cx - 18 * s), Math.round(cy - 18 * s), Math.round(36 * s), Math.round(36 * s), '#FFFFFF');
  fillRect(Math.round(cx - 9 * s), Math.round(cy - 9 * s), Math.round(18 * s), Math.round(18 * s), NAVY);
  for (let i = -1; i <= 1; i++) {
    fillRect(Math.round(cx + i * 14 * s - 2 * s), Math.round(cy - 30 * s), Math.round(4 * s), Math.round(12 * s), '#FFFFFF');
    fillRect(Math.round(cx + i * 14 * s - 2 * s), Math.round(cy + 18 * s), Math.round(4 * s), Math.round(12 * s), '#FFFFFF');
    fillRect(Math.round(cx - 30 * s), Math.round(cy + i * 14 * s - 2 * s), Math.round(12 * s), Math.round(4 * s), '#FFFFFF');
    fillRect(Math.round(cx + 18 * s), Math.round(cy + i * 14 * s - 2 * s), Math.round(12 * s), Math.round(4 * s), '#FFFFFF');
  }
}

// ---- stories: [tag, colour, headline, body, icon] ----
const STORIES = [
  ['UKRAINE', '#B42318', 'KYIV MOURNS', 'Russian strikes kill 13+ in Kyiv. The city holds a day of mourning as Zelenskyy seeks more interceptors.', iconCandle],
  ['MIDDLE EAST', '#0E7490', 'HORMUZ STANDOFF', 'Iran takes the US naval blockade to the UN. Tehran claims a tanker hit a mine in the strait.', iconShip],
  ['ASIA', '#15803D', 'KIM HEADS HOME', 'Kim Jong Un returns to North Korea by armoured train after a state visit to China and talks with Xi.', iconTrain],
  ['VENEZUELA', '#C2410C', 'GONZALEZ RETURNS', "Venezuela's exiled opposition leader comes home after Maduro's removal. Crowds demand elections now.", iconFlag],
  ['SERBIA', '#6D28D9', 'SERBIA BOYCOTT', "Vucic's ruling party quits the 27 Dec presidential race, clearing the way for the Student List.", iconBallot],
  ['TECH', '#1D4ED8', 'NVIDIA ON THE HILL', 'CEO Jensen Huang is grilled by US senators over AI chips reaching China.', iconChip],
];

// ---- draw ----
fillRect(0, 0, W, H, PAPER);

// Header band
fillRect(0, 0, W, 148, NAVY);
fillRect(0, 148, W, 4, GOLD);
const kicker = 'THE WORLD IN ONE IMAGE';
drawText(kicker, Math.round((W - textWidth(kicker, 2)) / 2), 26, 2, GOLD);
const dateLine = 'FRIDAY 4 DECEMBER 2026';
drawText(dateLine, Math.round((W - textWidth(dateLine, 6)) / 2), 56, 6, '#FFFFFF');
const sub = 'SIX STORIES THAT DEFINED THE DAY';
drawText(sub, Math.round((W - textWidth(sub, 2)) / 2), 116, 2, '#C7D0DE');

// Grid of panels: 2 cols x 3 rows
const GX = 16, GY = 168, PW = 496, PH = 252, GAP = 16;
STORIES.forEach((st, i) => {
  const [tag, colour, headline, body, icon] = st;
  const col = i % 2, row = Math.floor(i / 2);
  const x = GX + col * (PW + GAP);
  const y = GY + row * (PH + GAP);
  fillRect(x, y, PW, PH, CARD);
  // border
  fillRect(x, y, PW, 2, CARD_EDGE); fillRect(x, y + PH - 2, PW, 2, CARD_EDGE);
  fillRect(x, y, 2, PH, CARD_EDGE); fillRect(x + PW - 2, y, 2, PH, CARD_EDGE);
  // colour bar
  fillRect(x + 2, y + 2, PW - 4, 10, colour);
  // icon disc
  fillCircle(x + 62, y + 78, 42, colour);
  icon(x + 62, y + 78, 42);
  // tag
  drawText(tag, x + 122, y + 30, 2, colour);
  // headline (up to 2 lines)
  const headLines = wrapText(headline, 19);
  headLines.forEach((ln, li) => drawText(ln, x + 122, y + 56 + li * 30, 3, INK));
  // body
  const bodyTop = y + 56 + headLines.length * 30 + 12;
  drawWrapped(body, x + 122, bodyTop, 2, 29, MUTED, 20);
});

// Footer band
const FY = GY + 3 * PH + 2 * GAP + 8; // 168 + 756 + 32 + 8 = 964
fillRect(0, FY, W, H - FY, NAVY);
const also = "ALSO TODAY: ITALY'S GENERAL STRIKE HALTS TRAINS AND SCHOOLS  |  GAIA MAPS THE MILKY WAY IN RECORD DETAIL  |  OIL SLIDES, BRENT $92.94";
drawText(also, Math.round((W - textWidth(also, 1)) / 2), FY + 12, 1, '#FFFFFF');
const foot2 = 'ALL SIX STORIES HAPPENED OR WERE FIRST REPORTED ON 4 DECEMBER 2026  |  SOURCES: BBC, EURONEWS, NYT, NEWS WIRES';
drawText(foot2, Math.round((W - textWidth(foot2, 1)) / 2), FY + 32, 1, '#9AA7B8');

const out = join(dirname(fileURLToPath(import.meta.url)), 'entry.png');
const png = encodePNG();
writeFileSync(out, png);
console.log(`wrote ${out}: ${png.length} bytes, ${W}x${H}`);
