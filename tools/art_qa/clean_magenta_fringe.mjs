#!/usr/bin/env node
/* Surgical magenta-fringe pixel cleaner (converts R>175,B>175,G<85 fringe pixels to #141824 outline) */
import fs from 'fs';
import zlib from 'zlib';

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.concat([t, data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(crcBuf), 0);
  return Buffer.concat([len, t, data, crc]);
}

function cleanPNG(filePath) {
  const buf = fs.readFileSync(filePath);
  let pos = 8, width = 0, height = 0, ihdr = null;
  const idats = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.subarray(pos + 4, pos + 8).toString('ascii');
    const data = buf.subarray(pos + 8, pos + 8 + len);
    pos += 12 + len;
    if (type === 'IHDR') { ihdr = data; width = data.readUInt32BE(0); height = data.readUInt32BE(4); }
    else if (type === 'IDAT') idats.push(data);
    else if (type === 'IEND') break;
  }
  const raw = zlib.inflateSync(Buffer.concat(idats));
  const bpp = 4, stride = width * bpp;
  const recon = Buffer.alloc(height * stride);
  const paeth = (a, b, c) => {
    const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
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
  let cleaned = 0;
  for (let i = 0; i < width * height; i++) {
    const o = i * 4;
    const r = recon[o], g = recon[o+1], b = recon[o+2], a = recon[o+3];
    if (a > 128 && r > 175 && b > 175 && g < 85 && (r + b - 2 * g) > 200) {
      recon[o] = 20; recon[o+1] = 24; recon[o+2] = 36; recon[o+3] = 255;
      cleaned++;
    }
  }
  const outRaw = Buffer.alloc(height * (stride + 1));
  for (let y = 0; y < height; y++) {
    outRaw[y * (stride + 1)] = 0;
    recon.copy(outRaw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const outPng = Buffer.concat([
    Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]),
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', zlib.deflateSync(outRaw, { level: 9 })),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
  fs.writeFileSync(filePath, outPng);
  console.log(`CLEANED ${filePath}: ${cleaned} magenta fringe pixels replaced with #141824`);
}

cleanPNG(process.argv[2] || 'assets/bosses_v2/menor_sheet.png');
