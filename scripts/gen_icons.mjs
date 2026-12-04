#!/usr/bin/env node
/**
 * Python Akademi için bağımlılıksız PNG ikon üretici.
 * Node'un yerleşik zlib'i ile RGBA PNG yazar; harici paket gerekmez.
 */
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = join(ROOT, 'icons');

/* ---------------- PNG kodlayıcı ---------------- */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type, 'ascii');
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0);
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function encodePNG(width, height, rgba) {
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0; // filtre: none
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit derinliği
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/* ---------------- Çizim yardımcıları ---------------- */

const SS = 4; // süper örnekleme

function createCanvas(size) {
  return { size: size * SS, data: Buffer.alloc(size * SS * size * SS * 4) };
}

function blendPixel(canvas, x, y, r, g, b, a) {
  const { size, data } = canvas;
  if (x < 0 || y < 0 || x >= size || y >= size || a <= 0) return;
  const i = (y * size + x) * 4;
  const sa = a / 255;
  const da = data[i + 3] / 255;
  const oa = sa + da * (1 - sa);
  if (oa <= 0) return;
  data[i] = Math.round((r * sa + data[i] * da * (1 - sa)) / oa);
  data[i + 1] = Math.round((g * sa + data[i + 1] * da * (1 - sa)) / oa);
  data[i + 2] = Math.round((b * sa + data[i + 2] * da * (1 - sa)) / oa);
  data[i + 3] = Math.round(oa * 255);
}

function mix(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

function fillRoundedRect(canvas, size, x, y, w, h, radius, colorAt) {
  const r = Math.min(radius, w / 2, h / 2);
  const x0 = Math.max(0, Math.floor(x));
  const y0 = Math.max(0, Math.floor(y));
  const x1 = Math.min(size, Math.ceil(x + w));
  const y1 = Math.min(size, Math.ceil(y + h));
  for (let py = y0; py < y1; py += 1) {
    for (let px = x0; px < x1; px += 1) {
      const cx = px + 0.5;
      const cy = py + 0.5;
      const dx = Math.max(x + r - cx, 0, cx - (x + w - r));
      const dy = Math.max(y + r - cy, 0, cy - (y + h - r));
      if (dx * dx + dy * dy <= r * r) {
        const [cr, cg, cb, ca] = colorAt(px, py);
        blendPixel(canvas, px, py, cr, cg, cb, ca);
      }
    }
  }
}

const GLYPHS = {
  P: [
    '11110',
    '10001',
    '10001',
    '11110',
    '10000',
    '10000',
    '10000',
  ],
  y: [
    '10001',
    '10001',
    '10001',
    '01111',
    '00001',
    '00010',
    '11100',
  ],
};

function drawGlyph(canvas, size, glyph, x, y, cell, color) {
  const rows = GLYPHS[glyph];
  for (let row = 0; row < rows.length; row += 1) {
    for (let col = 0; col < rows[row].length; col += 1) {
      if (rows[row][col] === '1') {
        fillRoundedRect(
          canvas,
          size,
          x + col * cell,
          y + row * cell,
          cell + 0.5,
          cell + 0.5,
          cell * 0.12,
          () => [...color, 255],
        );
      }
    }
  }
}

function downsample(canvas, size) {
  const { size: bigSize, data } = canvas;
  const out = Buffer.alloc(size * size * 4);
  const n = SS * SS;
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let dy = 0; dy < SS; dy += 1) {
        for (let dx = 0; dx < SS; dx += 1) {
          const i = ((y * SS + dy) * bigSize + (x * SS + dx)) * 4;
          const alpha = data[i + 3];
          r += data[i] * alpha;
          g += data[i + 1] * alpha;
          b += data[i + 2] * alpha;
          a += alpha;
        }
      }
      const o = (y * size + x) * 4;
      if (a > 0) {
        out[o] = Math.round(r / a);
        out[o + 1] = Math.round(g / a);
        out[o + 2] = Math.round(b / a);
        out[o + 3] = Math.round(a / n);
      }
    }
  }
  return out;
}

/* ---------------- İkon tasarımı ---------------- */

const BG_TOP = [75, 139, 190]; // Python mavisi
const BG_BOTTOM = [32, 82, 124];
const FG = [255, 212, 59]; // Python sarısı
const SHADOW = [7, 15, 28];

function render(size, { maskable = false, rounded = true } = {}) {
  const big = size * SS;
  const canvas = createCanvas(size);

  // Arka plan
  const radius = rounded ? big * 0.225 : 0;
  fillRoundedRect(canvas, big, 0, 0, big, big, radius, (px, py) => {
    const t = py / big;
    const base = mix(BG_TOP, BG_BOTTOM, t);
    // sol üstte yumuşak ışık
    const lx = px / big - 0.22;
    const ly = py / big - 0.18;
    const glow = Math.max(0, 1 - Math.sqrt(lx * lx + ly * ly) * 2.1);
    const lit = mix(base, [130, 190, 235], glow * 0.35);
    return [...lit, 255];
  });

  // "Py" metni
  const contentWidth = big * (maskable ? 0.56 : 0.68);
  const cell = contentWidth / 11;
  const textWidth = cell * 11;
  const textHeight = cell * 7;
  const startX = (big - textWidth) / 2;
  const startY = (big - textHeight) / 2 - cell * 0.15;
  const shadowOffset = big * 0.014;

  drawGlyph(canvas, big, 'P', startX + shadowOffset, startY + shadowOffset, cell, SHADOW);
  drawGlyph(canvas, big, 'y', startX + 6 * cell + shadowOffset, startY + shadowOffset, cell, SHADOW);
  drawGlyph(canvas, big, 'P', startX, startY, cell, FG);
  drawGlyph(canvas, big, 'y', startX + 6 * cell, startY, cell, FG);

  return downsample(canvas, size);
}

function writeIcon(filename, size, options) {
  const rgba = render(size, options);
  const png = encodePNG(size, size, rgba);
  const target = join(OUT_DIR, filename);
  writeFileSync(target, png);
  console.log(`✓ ${filename} (${size}×${size}, ${(png.length / 1024).toFixed(1)} KB)`);
}

mkdirSync(OUT_DIR, { recursive: true });
console.log('Python Akademi ikonları üretiliyor…');
writeIcon('icon-192.png', 192, {});
writeIcon('icon-512.png', 512, {});
writeIcon('icon-maskable-512.png', 512, { maskable: true, rounded: false });
writeIcon('apple-touch-icon.png', 180, { rounded: false });
writeIcon('favicon-32.png', 32, {});
console.log('Bitti.');
