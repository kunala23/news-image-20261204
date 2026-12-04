// news-image-20261204 entry (Node 22, standard library only).
//
// The entry image is entry.png beside this file: a 1024x1024 front page drawn by
// generate-image.mjs (a 5x7 bitmap font, shapes and a hand-rolled PNG encoder, all
// in this repository) summing up Friday 4 December 2026 world news. This program
// copies it to the grader's output directory as entry.png.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const SRC = join(dirname(fileURLToPath(import.meta.url)), 'entry.png');
const DEST = join(OUT_DIR, 'entry.png');

const bytes = readFileSync(SRC);
const dims = pngDims(bytes);
if (dims === null) {
  console.error(`main.ts: ${SRC} is not a PNG I can measure; copying it anyway`);
} else {
  const problems = gateProblems(bytes.length, dims.width, dims.height);
  for (const p of problems) console.error(`main.ts: gate limit: ${p}`);
}
mkdirSync(OUT_DIR, { recursive: true });
// Only the file inside the output directory is ever given a mode; the directory
// itself is never chmodded, removed or renamed by this program. The explicit
// chmod matters: writeFileSync's mode is masked by the process umask, and the
// grader reads the output as another user, so the file must end up 0644.
writeFileSync(DEST, bytes, { mode: 0o644 });
chmodSync(DEST, 0o644);
console.log(`main.ts: wrote ${DEST} (${bytes.length} bytes${dims ? `, ${dims.width}x${dims.height}` : ''})`);

// ---- gate limits (same numbers the gate enforces: 1 MiB, 1024x1024) ----
function gateProblems(nbytes: number, width: number, height: number): string[] {
  const found: string[] = [];
  if (nbytes > 1048576) found.push(`entry.png is ${nbytes} bytes (max 1048576)`);
  if (width > 1024 || height > 1024) found.push(`entry.png is ${width}x${height} pixels (max 1024x1024)`);
  if (width < 1 || height < 1) found.push(`entry.png is ${width}x${height} pixels (min 1x1)`);
  return found;
}

// ---- PNG size from the IHDR chunk; null when the bytes are not a PNG ----
function pngDims(b: Buffer): { width: number; height: number } | null {
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length < 24 || !sig.every((v, i) => b[i] === v)) return null;
  if (b.toString('ascii', 12, 16) !== 'IHDR') return null;
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}
