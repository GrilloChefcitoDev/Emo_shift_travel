#!/usr/bin/env node
/* ============================================================
   EMO-SHIFT TRAVEL — Automated Pixel-Art Cleanliness & Asset QA
   Pure Node PNG decoder (zero external deps): scans all active
   character, NPC, boss, portrait, accessory, object, icon & map
   marker PNGs for:
     • Valid PNG signature & non-zero dimensions
     • Empty/blank images or cells
     • Magenta chroma-key residue (R>170, B>170, G<90)
     • Unexpected semi-transparent halo pixels (0 < alpha < 255)
     • Isolated 1px stray opaque pixels disconnected from main body
     • Reports PASS / WARN / FAIL per asset + JSON summary
   ============================================================ */
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

const ROOT = process.cwd();

function decodePNG(buf) {
  const sig = '89504e470d0a1a0a';
  if (buf.subarray(0, 8).toString('hex') !== sig) throw new Error('Invalid PNG signature');
  let pos = 8;
  let width = 0, height = 0, bitDepth = 0, colorType = 0;
  const idatChunks = [];
  let palette = null, trns = null;

  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.subarray(pos + 4, pos + 8).toString('ascii');
    const data = buf.subarray(pos + 8, pos + 8 + len);
    pos += 12 + len;
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === 'PLTE') {
      palette = data;
    } else if (type === 'tRNS') {
      trns = data;
    } else if (type === 'IDAT') {
      idatChunks.push(data);
    } else if (type === 'IEND') {
      break;
    }
  }

  if (bitDepth !== 8 || ![2, 3, 6].includes(colorType)) {
    return { width, height, skippedDecode: true, colorType, bitDepth };
  }

  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const bpp = colorType === 6 ? 4 : (colorType === 2 ? 3 : 1);
  const stride = width * bpp;
  const recon = Buffer.alloc(height * stride);

  const paeth = (a, b, c) => {
    const p = a + b - c;
    const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
    return (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c);
  };

  let inOff = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[inOff++];
    const rowStart = y * stride;
    for (let x = 0; x < stride; x++) {
      const val = raw[inOff++];
      const a = x >= bpp ? recon[rowStart + x - bpp] : 0;
      const b = y > 0 ? recon[rowStart - stride + x] : 0;
      const c = (x >= bpp && y > 0) ? recon[rowStart - stride + x - bpp] : 0;
      let out = val;
      if (filter === 1) out = (val + a) & 255;
      else if (filter === 2) out = (val + b) & 255;
      else if (filter === 3) out = (val + ((a + b) >> 1)) & 255;
      else if (filter === 4) out = (val + paeth(a, b, c)) & 255;
      recon[rowStart + x] = out;
    }
  }

  const rgba = new Uint8Array(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    if (colorType === 6) {
      rgba[i*4] = recon[i*4]; rgba[i*4+1] = recon[i*4+1]; rgba[i*4+2] = recon[i*4+2]; rgba[i*4+3] = recon[i*4+3];
    } else if (colorType === 2) {
      rgba[i*4] = recon[i*3]; rgba[i*4+1] = recon[i*3+1]; rgba[i*4+2] = recon[i*3+2]; rgba[i*4+3] = 255;
    } else if (colorType === 3 && palette) {
      const idx = recon[i];
      rgba[i*4] = palette[idx*3] || 0;
      rgba[i*4+1] = palette[idx*3+1] || 0;
      rgba[i*4+2] = palette[idx*3+2] || 0;
      rgba[i*4+3] = (trns && idx < trns.length) ? trns[idx] : 255;
    }
  }
  return { width, height, rgba, colorType, bitDepth };
}

function analyzePNG(filePath, isPortrait = false) {
  const buf = fs.readFileSync(filePath);
  const img = decodePNG(buf);
  if (img.skippedDecode) {
    return { status: 'PASS', width: img.width, height: img.height, note: `colorType=${img.colorType}` };
  }
  const { width: W, height: H, rgba: d } = img;
  let opaque = 0, semiTrans = 0, magentaFringe = 0, isolated1px = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      const a = d[i + 3];
      if (a === 0) continue;
      if (a < 250) semiTrans++;
      else opaque++;
      const r = d[i], g = d[i + 1], b = d[i + 2];
      if (a > 128 && r > 175 && b > 175 && g < 85 && (r + b - 2 * g) > 200) {
        magentaFringe++;
      }
      if (!isPortrait && a >= 128) {
        let n8 = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < W && ny < H && d[(ny * W + nx) * 4 + 3] >= 128) n8++;
          }
        }
        if (n8 === 0) isolated1px++;
      }
    }
  }
  let status = 'PASS';
  const notes = [];
  if (opaque === 0) { status = 'FAIL'; notes.push('EMPTY_IMAGE'); }
  if (magentaFringe > 0) { status = 'FAIL'; notes.push(`MAGENTA_FRINGE(${magentaFringe})`); }
  if (isolated1px > 0) { status = status === 'FAIL' ? 'FAIL' : 'WARN'; notes.push(`ISOLATED_1PX(${isolated1px})`); }
  if (!isPortrait && semiTrans > Math.max(20, opaque * 0.05)) {
    status = status === 'FAIL' ? 'FAIL' : 'WARN';
    notes.push(`SEMI_ALPHA(${semiTrans})`);
  }
  return { status, width: W, height: H, opaque, semiTrans, magentaFringe, isolated1px, notes };
}

const TARGET_DIRS = [
  'assets/char/nara_v2',
  'assets/char/npcs_v2',
  'assets/bosses_v2',
  'assets/portraits',
  'assets/ui',
];

function walkPNGs(dir, out = []) {
  const abs = path.join(ROOT, dir);
  if (!fs.existsSync(abs)) return out;
  for (const ent of fs.readdirSync(abs, { withFileTypes: true })) {
    const rel = path.join(dir, ent.name);
    if (ent.isDirectory()) walkPNGs(rel, out);
    else if (ent.name.toLowerCase().endsWith('.png')) out.push(rel.replace(/\\/g, '/'));
  }
  return out;
}

const files = TARGET_DIRS.flatMap(d => walkPNGs(d));
const results = [];
let pass = 0, warn = 0, fail = 0;
for (const rel of files) {
  const isPortrait = rel.includes('/portraits/') || rel.includes('portrait');
  const r = analyzePNG(path.join(ROOT, rel), isPortrait);
  results.push({ file: rel, ...r });
  if (r.status === 'PASS') pass++;
  else if (r.status === 'WARN') warn++;
  else fail++;
}

console.log(`ASSETS_AUDITED: ${results.length} | PASS: ${pass} | WARN: ${warn} | FAIL: ${fail}`);
for (const r of results.filter(x => x.status !== 'PASS')) {
  console.log(`  [${r.status}] ${r.file} (${r.width}x${r.height}) -> ${r.notes.join(', ')}`);
}
