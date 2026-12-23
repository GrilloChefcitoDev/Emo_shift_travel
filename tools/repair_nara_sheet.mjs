#!/usr/bin/env node
/* ============================================================
   EMO-SHIFT TRAVEL — REPARACIÓN URGENTE DE NARA (v3.1)
   ------------------------------------------------------------
   100 % IDEMPOTENTE (solo lee fuentes originales de solo lectura;
   JAMÁS lee su propia salida assets/char/nara_v2/nara_master_sheet.png).

   1. RESTAURA fielmente TODAS las animaciones originales aprobadas
      de Nara v2 (tools/build_nara_v2.mjs) en sus posiciones exactas
      de las filas 0..2 (y = 0, 64, 128):
        idle_0..3, jump_start, ascend, fall, land, brake, turn, wall,
        crouch_0, crouch_1, hurt, recover, interact, talk_0, talk_1,
        lookup, victory_0, victory_1.
   2. AÍSLA Y MEJORA EXCLUSIVAMENTE:
        • walk_0..walk_5 (ciclo contralateral de 6 frames sin brazo pegado)
        • run_0..run_5   (carrera atlética contralateral de 6 frames)
        • dash_0..dash_2 (impulso direccional claro + recuperación)
   3. Exporta:
        • assets/char/nara_v2/nara_master_sheet.png (576x256, 9x4 = 36 celdas)
        • assets/char/nara_v2/nara_atlas.json (version 3.1)
        • js/43a_nara_atlas.js
        • docs/nara_animation_repair/screenshots/qa_all_36_frames_restored.png
   ============================================================ */
import fs from 'fs';
import path from 'path';
import http from 'http';
import { spawn } from 'child_process';

const ROOT = process.cwd();
const BRAIN = 'C:\\Users\\jeiro\\.gemini\\antigravity\\brain\\3ecd71fa-1ac4-4d61-85f5-10c2ff89d2b2';

// STRICTLY READ-ONLY ORIGINAL SOURCES (NEVER reads nara_master_sheet.png!)
const SOURCES = {
  locomotion: path.join(BRAIN, 'nara_sprite_sheet_v2_1797752471082.jpg'),
  actionOrig: path.join(BRAIN, 'nara_action_spritesheet_1797752445143.jpg'),
  actionDash: path.join(BRAIN, 'nara_action_spritesheet_1797772701222.jpg'),
};

for (const [k, p] of Object.entries(SOURCES)) {
  if (!fs.existsSync(p)) {
    console.error(`MISSING READ-ONLY SOURCE [${k}]: ${p}`);
    process.exit(1);
  }
}

function findChrome() {
  const cands = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ];
  for (const c of cands) if (fs.existsSync(c)) return c;
  throw new Error('Chrome/Edge not found');
}

function saveDataUrl(outPath, dataUrl) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, Buffer.from(dataUrl.replace(/^data:image\/png;base64,/, ''), 'base64'));
}

async function run() {
  const existingAtlasSrc = fs.readFileSync(path.join(ROOT, 'js', '43a_nara_atlas.js'), 'utf8');
  const jsonMatch = existingAtlasSrc.match(/window\.NARA_V2_ATLAS\s*=\s*(\{[\s\S]*\});/);
  if (!jsonMatch) throw new Error('Could not parse existing NARA_V2_ATLAS');
  const oldAtlas = JSON.parse(jsonMatch[1]);

  const server = http.createServer((req, res) => {
    const u = (req.url || '/').split('?')[0];
    if (u === '/repair.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(REPAIR_HTML.replace('__OLD_ATLAS_JSON__', JSON.stringify(oldAtlas)));
      return;
    }
    if (u.startsWith('/src/')) {
      const fp = SOURCES[u.slice(5)];
      if (!fp || !fs.existsSync(fp)) { res.writeHead(404); res.end('404'); return; }
      res.writeHead(200, { 'Content-Type': 'image/jpeg' });
      fs.createReadStream(fp).pipe(res);
      return;
    }
    res.writeHead(404); res.end('404');
  });

  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const cdpPort = 9512 + Math.floor(Math.random() * 200);
  const userDataDir = path.join(BRAIN, 'scratch', 'chrome_nara_repair_' + Date.now());
  fs.mkdirSync(userDataDir, { recursive: true });

  const chrome = spawn(findChrome(), [
    '--headless=new', '--disable-gpu', '--no-sandbox',
    `--remote-debugging-port=${cdpPort}`,
    `--user-data-dir=${userDataDir}`,
    'about:blank',
  ], { stdio: 'ignore' });

  try {
    let wsUrl = null;
    for (let i = 0; i < 60; i++) {
      await new Promise(r => setTimeout(r, 150));
      try {
        const ps = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
        const p = ps.find(x => x.type === 'page' && x.webSocketDebuggerUrl);
        if (p) { wsUrl = p.webSocketDebuggerUrl; break; }
      } catch {}
    }
    if (!wsUrl) throw new Error('CDP timeout');

    const ws = new WebSocket(wsUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    let nid = 0;
    const pend = new Map();
    ws.onmessage = ev => {
      const m = JSON.parse(ev.data);
      if (m.id && pend.has(m.id)) {
        const { res, rej } = pend.get(m.id);
        pend.delete(m.id);
        if (m.error) rej(new Error(m.error.message)); else res(m.result);
      }
    };
    const send = (method, params = {}) => new Promise((res, rej) => {
      const id = ++nid;
      pend.set(id, { res, rej });
      ws.send(JSON.stringify({ id, method, params }));
    });

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Page.navigate', { url: `http://127.0.0.1:${port}/repair.html` });

    let result = null;
    for (let i = 0; i < 200; i++) {
      await new Promise(r => setTimeout(r, 150));
      const ev = await send('Runtime.evaluate', {
        expression: 'window.__ERR__ ? ("ERR:" + window.__ERR__) : (window.__DONE__ ? "DONE" : "WAIT")',
        returnByValue: true,
      });
      const v = ev.result && ev.result.value;
      if (v === 'DONE') {
        const d = await send('Runtime.evaluate', { expression: 'JSON.stringify(window.__RES__)', returnByValue: true });
        result = JSON.parse(d.result.value);
        break;
      }
      if (v && v.startsWith('ERR:')) throw new Error(v);
    }
    if (!result) throw new Error('Repair baker timed out');

    saveDataUrl(path.join(ROOT, 'assets', 'char', 'nara_v2', 'nara_master_sheet.png'), result.naraSheet);
    fs.writeFileSync(
      path.join(ROOT, 'assets', 'char', 'nara_v2', 'nara_atlas.json'),
      JSON.stringify(result.atlas, null, 2),
      'utf8'
    );
    fs.writeFileSync(
      path.join(ROOT, 'js', '43a_nara_atlas.js'),
      `/* Auto-generated by tools/repair_nara_sheet.mjs — Nara v3.1 Restored + Isolated Walk/Run/Dash */\n"use strict";\nwindow.NARA_V2_ATLAS = ${JSON.stringify(result.atlas)};\n`,
      'utf8'
    );
    saveDataUrl(
      path.join(ROOT, 'docs', 'nara_animation_repair', 'screenshots', 'qa_all_36_frames_restored.png'),
      result.qaSheet
    );

    console.log('NARA_REPAIR_V31_OK:', JSON.stringify(result.report, null, 2));
    ws.close();
  } finally {
    chrome.kill('SIGKILL');
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }
}

const REPAIR_HTML = `<!doctype html>
<html><head><meta charset="utf-8"><title>Nara v3.1 Repair Baker</title></head>
<body><script>
const OLD_ATLAS = __OLD_ATLAS_JSON__;
const CELL = 64;
const ROOT_X = 32;
const FOOT_Y = 58;
const TARGET_STAND_H = 46;

function loadImg(url) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => res(img);
    img.onerror = () => rej(new Error('Failed ' + url));
    img.src = url;
  });
}

function imgToCanvas(img, sx=0, sy=0, sw=img.width, sh=img.height) {
  const c = document.createElement('canvas');
  c.width = sw; c.height = sh;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
  return { c, ctx, data: ctx.getImageData(0, 0, sw, sh) };
}

// EXACT original chromaKeyBFS from tools/build_nara_v2.mjs
function chromaKeyBFS(imgData) {
  const { width: W, height: H, data: d } = imgData;
  const vis = new Uint8Array(W * H);
  const bg = new Uint8Array(W * H);
  function isBgColor(r, g, b) {
    return (r > 145 && b > 145 && g < 125 && (r + b) - 2 * g > 130);
  }
  const q = new Int32Array(W * H);
  let head = 0, tail = 0;
  function push(x, y) {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const idx = y * W + x;
    if (vis[idx]) return;
    const o = idx * 4;
    if (!isBgColor(d[o], d[o+1], d[o+2])) return;
    vis[idx] = 1; bg[idx] = 1; q[tail++] = idx;
  }
  for (let x = 0; x < W; x++) { push(x, 0); push(x, H - 1); }
  for (let y = 0; y < H; y++) { push(0, y); push(W - 1, y); }
  while (head < tail) {
    const idx = q[head++];
    const x = idx % W, y = (idx / W) | 0;
    push(x - 1, y); push(x + 1, y); push(x, y - 1); push(x, y + 1);
  }
  for (let i = 0; i < W * H; i++) {
    if (bg[i]) continue;
    const o = i * 4;
    const r = d[o], g = d[o+1], b = d[o+2];
    if (r > 180 && b > 180 && g < 95 && (r + b) - 2 * g > 210) bg[i] = 1;
  }
  for (let i = 0; i < W * H; i++) if (bg[i]) d[i * 4 + 3] = 0;
  for (let pass = 0; pass < 2; pass++) {
    const toErase = [];
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const idx = y * W + x, o = idx * 4;
        if (d[o + 3] === 0) continue;
        const adjBg = (d[(idx - 1)*4 + 3] === 0) || (d[(idx + 1)*4 + 3] === 0) ||
                      (d[(idx - W)*4 + 3] === 0) || (d[(idx + W)*4 + 3] === 0);
        if (!adjBg) continue;
        const r = d[o], g = d[o+1], b = d[o+2];
        const magentaExcess = (r + b) * 0.5 - g;
        if (magentaExcess > 48 && r > 90 && b > 90) toErase.push(idx);
        else if (magentaExcess > 24 && b > g + 18) { d[o] = 20; d[o+1] = 24; d[o+2] = 36; }
      }
    }
    for (const idx of toErase) d[idx * 4 + 3] = 0;
  }
}

function getBBox(imgData, x0=0, y0=0, x1=imgData.width, y1=imgData.height) {
  const { width: W, data: d } = imgData;
  let minX = x1, minY = y1, maxX = x0 - 1, maxY = y0 - 1;
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      if (d[(y * W + x) * 4 + 3] > 128) {
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX) return null;
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1, maxX, maxY };
}

function getCoreCenterX(imgData, bb) {
  const { width: W, data: d } = imgData;
  const yStart = bb.y, yEnd = bb.y + Math.floor(bb.h * 0.72);
  let sumX = 0, cnt = 0;
  for (let y = yStart; y < yEnd; y++) {
    for (let x = bb.x; x <= bb.maxX; x++) {
      const o = (y * W + x) * 4;
      if (d[o + 3] > 128) {
        const r = d[o], g = d[o+1], b = d[o+2];
        const isScarfRed = (r > 155 && r > g * 1.35 && r > b * 1.4 && x < bb.x + bb.w * 0.35);
        const w = isScarfRed ? 0.15 : 1.0;
        sumX += x * w; cnt += w;
      }
    }
  }
  return cnt > 0 ? sumX / cnt : (bb.x + bb.w * 0.5);
}

// Keep only main connected component on a 64x64 cell to prevent stray specks
function keepMainComponent64(cv) {
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  const id = ctx.getImageData(0, 0, CELL, CELL);
  const d = id.data;
  const n = CELL * CELL;
  const comp = new Int32Array(n);
  const q = new Int32Array(n);
  let cid = 0, bestCid = 0, bestSize = 0;
  for (let i = 0; i < n; i++) {
    if (d[i*4+3] < 128 || comp[i]) continue;
    cid++;
    let h = 0, t = 0, cnt = 0;
    comp[i] = cid; q[t++] = i;
    while (h < t) {
      const cur = q[h++]; cnt++;
      const cx = cur % CELL, cy = (cur - cx) / CELL;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = cx + dx, ny = cy + dy;
          if (nx < 0 || ny < 0 || nx >= CELL || ny >= CELL) continue;
          const ni = ny * CELL + nx;
          if (!comp[ni] && d[ni*4+3] >= 128) { comp[ni] = cid; q[t++] = ni; }
        }
      }
    }
    if (cnt > bestSize) { bestSize = cnt; bestCid = cid; }
  }
  for (let i = 0; i < n; i++) {
    if (comp[i] && comp[i] !== bestCid) d[i*4+3] = 0;
  }
  ctx.putImageData(id, 0, 0);
  return cv;
}

// EXACT original bakeCell64 from tools/build_nara_v2.mjs
function bakeCell64(srcCanvas, bb, uniformScale, coreCX, targetFootY, dxShift=0, dyShift=0) {
  const out = document.createElement('canvas');
  out.width = CELL; out.height = CELL;
  const octx = out.getContext('2d', { willReadFrequently: true });
  octx.imageSmoothingEnabled = false;
  const sctx = srcCanvas.getContext('2d', { willReadFrequently: true });
  const srcD = sctx.getImageData(0, 0, srcCanvas.width, srcCanvas.height).data;
  const SW = srcCanvas.width, SH = srcCanvas.height;
  const outImg = octx.createImageData(CELL, CELL);
  const od = outImg.data;
  for (let oy = 0; oy < CELL; oy++) {
    for (let ox = 0; ox < CELL; ox++) {
      const sx = coreCX + (ox - (ROOT_X + dxShift)) / uniformScale;
      const sy = bb.maxY + (oy - (targetFootY + dyShift)) / uniformScale;
      const ix = Math.round(sx), iy = Math.round(sy);
      if (ix < bb.x - 1 || ix > bb.maxX + 1 || iy < bb.y - 1 || iy > bb.maxY + 1) continue;
      if (ix < 0 || iy < 0 || ix >= SW || iy >= SH) continue;
      const rad = Math.max(0, Math.floor(0.42 / uniformScale));
      let opaque = 0, total = 0, sumR = 0, sumG = 0, sumB = 0, darkCnt = 0;
      const cIdx = (iy * SW + ix) * 4;
      const centerAlpha = srcD[cIdx + 3];
      if (rad <= 0) {
        if (centerAlpha > 140) {
          const oi = (oy * CELL + ox) * 4;
          od[oi] = srcD[cIdx]; od[oi+1] = srcD[cIdx+1]; od[oi+2] = srcD[cIdx+2]; od[oi+3] = 255;
        }
        continue;
      }
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          const px = ix + dx, py = iy + dy;
          if (px < 0 || py < 0 || px >= SW || py >= SH) continue;
          total++;
          const pi = (py * SW + px) * 4;
          if (srcD[pi + 3] > 140) {
            opaque++;
            const r = srcD[pi], g = srcD[pi+1], b = srcD[pi+2];
            sumR += r; sumG += g; sumB += b;
            if ((r + g + b) < 110) darkCnt++;
          }
        }
      }
      if (centerAlpha > 140 || (opaque >= total * 0.45)) {
        const oi = (oy * CELL + ox) * 4;
        if (centerAlpha > 140 && (srcD[cIdx] + srcD[cIdx+1] + srcD[cIdx+2]) < 120) {
          od[oi] = srcD[cIdx]; od[oi+1] = srcD[cIdx+1]; od[oi+2] = srcD[cIdx+2]; od[oi+3] = 255;
        } else if (darkCnt >= opaque * 0.55 && opaque > 0) {
          od[oi] = 22; od[oi+1] = 26; od[oi+2] = 38; od[oi+3] = 255;
        } else if (centerAlpha > 140) {
          od[oi] = srcD[cIdx]; od[oi+1] = srcD[cIdx+1]; od[oi+2] = srcD[cIdx+2]; od[oi+3] = 255;
        } else if (opaque > 0) {
          od[oi] = Math.round(sumR / opaque);
          od[oi+1] = Math.round(sumG / opaque);
          od[oi+2] = Math.round(sumB / opaque);
          od[oi+3] = 255;
        }
      }
    }
  }
  const copy = new Uint8ClampedArray(od);
  for (let y = 1; y < CELL - 1; y++) {
    for (let x = 1; x < CELL - 1; x++) {
      const i = (y * CELL + x) * 4;
      if (copy[i + 3] === 0) continue;
      let neigh = 0;
      if (copy[((y-1)*CELL + x)*4 + 3] > 0) neigh++;
      if (copy[((y+1)*CELL + x)*4 + 3] > 0) neigh++;
      if (copy[(y*CELL + x-1)*4 + 3] > 0) neigh++;
      if (copy[(y*CELL + x+1)*4 + 3] > 0) neigh++;
      if (neigh === 0) { od[i + 3] = 0; continue; }
      const r = copy[i], g = copy[i+1], b = copy[i+2];
      if (neigh < 4 && (r + b) * 0.5 - g > 38 && b > 100) {
        od[i] = 20; od[i+1] = 24; od[i+2] = 36;
      }
    }
  }
  octx.putImageData(outImg, 0, 0);
  return keepMainComponent64(out);
}

// EXACT original makeDerivedFrame from tools/build_nara_v2.mjs
function makeDerivedFrame(baseCanvas, kind) {
  const c = document.createElement('canvas');
  c.width = CELL; c.height = CELL;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false;
  if (kind === 'crouch_0' || kind === 'crouch_1') {
    const dx = kind === 'crouch_1' ? 1 : 0;
    ctx.drawImage(baseCanvas, 0, 26, CELL, CELL - 26, dx, 31, CELL, CELL - 31);
    ctx.drawImage(baseCanvas, 0, 0, CELL, 28, dx + 1, 6, CELL, 28);
    return c;
  }
  if (kind === 'hurt') {
    ctx.save(); ctx.translate(ROOT_X - 2, FOOT_Y); ctx.rotate(-0.11); ctx.translate(-ROOT_X, -FOOT_Y);
    ctx.drawImage(baseCanvas, 0, 0); ctx.restore();
    return c;
  }
  if (kind === 'recover') {
    ctx.save(); ctx.translate(ROOT_X, FOOT_Y); ctx.scale(1.03, 0.96); ctx.translate(-ROOT_X, -FOOT_Y);
    ctx.drawImage(baseCanvas, 0, 0); ctx.restore();
    return c;
  }
  if (kind === 'interact') { ctx.drawImage(baseCanvas, 1, 0); return c; }
  if (kind === 'talk_1') {
    ctx.drawImage(baseCanvas, 0, 0);
    const id = ctx.getImageData(0, 0, CELL, CELL);
    const d = id.data;
    let mouthX = 35, mouthY = 27;
    for (let y = 22; y <= 29; y++) {
      for (let x = 31; x <= 39; x++) {
        const o = (y * CELL + x) * 4;
        if (d[o+3] > 128 && d[o] > 210 && d[o+1] > 165 && d[o+2] > 125) { mouthX = x; mouthY = y; }
      }
    }
    ctx.fillStyle = '#9e4e44'; ctx.fillRect(mouthX - 2, mouthY - 1, 2, 2);
    ctx.fillStyle = '#e8907e'; ctx.fillRect(mouthX - 2, mouthY, 1, 1);
    return c;
  }
  if (kind === 'victory_1') {
    const srcCtx = baseCanvas.getContext('2d', { willReadFrequently: true });
    const bb = getBBox(srcCtx.getImageData(0, 0, CELL, CELL));
    const shiftY = bb ? (FOOT_Y - bb.maxY) : 0;
    ctx.drawImage(baseCanvas, 0, shiftY);
    return c;
  }
  ctx.drawImage(baseCanvas, 0, 0);
  return c;
}

function shiftCell(srcCv, dx = 0, dy = 0) {
  const cv = document.createElement('canvas');
  cv.width = CELL; cv.height = CELL;
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(srcCv, dx, dy);
  return cv;
}

// Compress upper body down 1px while keeping boots firmly planted on FOOT_Y = 58 (zero floor-sinking!)
function makeGroundedAbsorbFrame(baseCv) {
  const cv = document.createElement('canvas');
  cv.width = CELL; cv.height = CELL;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false;
  // Lower legs & boots (y: 46..63) stay 100% locked on ground line FOOT_Y = 58
  ctx.drawImage(baseCv, 0, 46, CELL, CELL - 46, 0, 46, CELL, CELL - 46);
  // Head & torso (y: 0..46) settle 1px downward cleanly into the stride
  ctx.drawImage(baseCv, 0, 0, CELL, 47, 0, 1, CELL, 47);
  return keepMainComponent64(cv);
}

// Athletic forward-leaning passing frame for RUN (prevents upright "compressed pole" snap between run_1 and run_2!)
function makeRunPassingFrame(basePassCv, swapLegDepth = false) {
  const cv = document.createElement('canvas');
  cv.width = CELL; cv.height = CELL;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false;
  // Lower legs (y: 45..63) stay grounded on FOOT_Y = 58
  ctx.drawImage(basePassCv, 0, 45, CELL, CELL - 45, 0, 45, CELL, CELL - 45);
  // Torso & arms (y: 30..45) lean +1px forward
  ctx.drawImage(basePassCv, 0, 30, CELL, 16, 1, 30, CELL, 16);
  // Head & hair (y: 0..30) lean +2px forward and +1px down for cohesive running momentum
  ctx.drawImage(basePassCv, 0, 0, CELL, 31, 2, 1, CELL, 31);
  if (swapLegDepth) {
    const id = ctx.getImageData(0, 0, CELL, CELL);
    const d = id.data;
    for (let y = 45; y <= 58; y++) {
      for (let x = 18; x <= 44; x++) {
        const i = (y * CELL + x) * 4;
        if (d[i + 3] < 128) continue;
        const r = d[i], g = d[i + 1], b = d[i + 2];
        if (r + g + b < 100) continue;
        if (x >= ROOT_X) {
          d[i] = Math.max(24, Math.round(r * 0.85));
          d[i + 1] = Math.max(28, Math.round(g * 0.87));
          d[i + 2] = Math.max(38, Math.round(b * 0.90));
        } else {
          d[i] = Math.min(242, Math.round(r * 1.12 + 5));
          d[i + 1] = Math.min(242, Math.round(g * 1.10 + 4));
          d[i + 2] = Math.min(242, Math.round(b * 1.08 + 3));
        }
      }
    }
    ctx.putImageData(id, 0, 0);
  }
  return keepMainComponent64(cv);
}

// Build crisp contralateral opposite walk/run frame (clean 1px outline, ZERO double-hand artifact, ZERO floor-sinking!)
function buildContralateralOppositeFrame(baseCv, mode = 'walk', absorbDown = false, phase = 'peak') {
  const cv = document.createElement('canvas');
  cv.width = CELL; cv.height = CELL;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false;
  if (absorbDown) {
    ctx.drawImage(baseCv, 0, 46, CELL, CELL - 46, 0, 46, CELL, CELL - 46);
    ctx.drawImage(baseCv, 0, 0, CELL, 47, 0, 1, CELL, 47);
  } else {
    ctx.drawImage(baseCv, 0, 0);
  }

  const dyBody = absorbDown ? 1 : 0;
  const id = ctx.getImageData(0, 0, CELL, CELL);
  const d = id.data;
  const isRun = (mode === 'run');
  const y0 = 33 + dyBody, y1 = 46 + dyBody;

  // 1) Erase the trailing near arm/hand on the rear-left side (x: 15..26) while protecting scarf, torso & bag strap
  for (let y = y0; y <= y1; y++) {
    for (let x = 15; x <= 26; x++) {
      if (y < 0 || y >= CELL) continue;
      const p = (y * CELL + x) * 4;
      if (d[p + 3] < 128) continue;
      const r = d[p], g = d[p + 1], b = d[p + 2];
      const isScarf = (r > 135 && r > g * 1.38 && r > b * 1.38 && y <= 37 + dyBody);
      if (isScarf) continue;
      const isSkin = (r > 180 && g > 125 && b > 90 && r > g && g > b);
      const isDarkOutline = (r < 48 && g < 54 && b < 72);
      const isJacketArm = (b > r + 4 && g > r && x <= 25);
      const isBagStrap = (r > 105 && g > 65 && b < 80 && x >= 24 && y >= 41 + dyBody);
      if (isBagStrap) continue;
      if (isSkin || isJacketArm || (isDarkOutline && x <= 24)) {
        d[p + 3] = 0;
      }
    }
  }

  // 2) Cleanly trim the far front outstretched hand across FULL height (y: 29..45) — fixes double-hand on run_4!
  for (let y = 29 + dyBody; y <= 45 + dyBody; y++) {
    for (let x = 39; x <= 49; x++) {
      if (y < 0 || y >= CELL) continue;
      const p = (y * CELL + x) * 4;
      if (d[p + 3] < 128) continue;
      const r = d[p], g = d[p + 1], b = d[p + 2];
      const isScarf = (r > 135 && r > g * 1.38 && r > b * 1.38);
      if (isScarf) continue;
      // Protect face/hair pixels in upper zone (y <= 31 and x <= 40)
      if (y <= 31 + dyBody && x <= 40) continue;
      d[p + 3] = 0;
    }
  }
  ctx.putImageData(id, 0, 0);

  // 3) Re-seal crisp 1px dark outline along erased jacket back edge so silhouette stays 100% solid
  const id2 = ctx.getImageData(0, 0, CELL, CELL);
  const d2 = id2.data;
  const seal = [];
  for (let y = y0; y <= y1; y++) {
    for (let x = 23; x <= 30; x++) {
      const idx = y * CELL + x;
      if (d2[idx * 4 + 3] > 0) continue;
      const rightOpaque = (x + 1 < CELL && d2[(idx + 1) * 4 + 3] > 128);
      if (rightOpaque) seal.push(idx);
    }
  }
  for (const idx of seal) {
    d2[idx * 4] = 20; d2[idx * 4 + 1] = 24; d2[idx * 4 + 2] = 36; d2[idx * 4 + 3] = 255;
  }
  ctx.putImageData(id2, 0, 0);

  // 4) Paint far arm swinging subtly BACK behind hip (clean compact 3x4 pixel silhouette)
  const backHandX = isRun ? 23 : 24;
  const backHandY = (isRun ? 41 : 42) + dyBody;
  ctx.fillStyle = '#141824';
  ctx.fillRect(backHandX - 1, backHandY - 1, 4, 4);
  ctx.fillStyle = '#2d4759';
  ctx.fillRect(backHandX, backHandY - 1, 2, 2);
  ctx.fillStyle = '#cfa082';
  ctx.fillRect(backHandX, backHandY + 1, 2, 2);

  // 5) Paint the NEAR arm swinging FORWARD with authentic slim Terraria-style pixel shading (NO heavy 5px black blob!)
  const shX = 30, shY = 34 + dyBody;
  let elX, elY, hdX, hdY;
  if (isRun) {
    if (phase === 'peak') {
      elX = 33; elY = 39 + dyBody;
      hdX = 39; hdY = 36 + dyBody;
    } else {
      elX = 32; elY = 39 + dyBody;
      hdX = 38; hdY = 37 + dyBody;
    }
  } else {
    if (phase === 'peak') {
      elX = 32; elY = 39 + dyBody;
      hdX = 37; hdY = 41 + dyBody;
    } else {
      elX = 32; elY = 39 + dyBody;
      hdX = 35; hdY = 41 + dyBody;
    }
  }

  // Paint onto a mini layer so we apply a clean 1px outline ONLY around the outer arm contour
  const armCv = document.createElement('canvas');
  armCv.width = CELL; armCv.height = CELL;
  const ac = armCv.getContext('2d', { willReadFrequently: true });
  ac.imageSmoothingEnabled = false;

  function drawArmSeg(ax, ay, bx, by) {
    const steps = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1) * 3;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = Math.round(ax + (bx - ax) * t);
      const py = Math.round(ay + (by - ay) * t);
      ac.fillStyle = '#2b4c5e';
      ac.fillRect(px - 1, py, 3, 2);
      ac.fillStyle = '#47728a';
      ac.fillRect(px - 1, py - 1, 2, 1);
    }
  }
  drawArmSeg(shX, shY, elX, elY);
  drawArmSeg(elX, elY, hdX, hdY);
  // Highlight on shoulder & forearm
  ac.fillStyle = '#6d9cb3';
  ac.fillRect(shX - 1, shY - 1, 2, 1);
  // Crisp compact hand (3x3)
  ac.fillStyle = '#f2c7a4';
  ac.fillRect(hdX, hdY - 1, 2, 2);
  ac.fillStyle = '#d69f7e';
  ac.fillRect(hdX, hdY + 1, 2, 1);

  // Add subtle 1px border ONLY on bottom/outer edges of armCv (keeps torso clean & un-crowded)
  const aid = ac.getImageData(0, 0, CELL, CELL);
  const ad = aid.data;
  const edgePts = [];
  for (let y = 1; y < CELL - 1; y++) {
    for (let x = 1; x < CELL - 1; x++) {
      const i = (y * CELL + x) * 4;
      if (ad[i + 3] > 0) continue;
      const up = ad[((y - 1) * CELL + x) * 4 + 3] > 128;
      const left = ad[(y * CELL + x - 1) * 4 + 3] > 128;
      const right = ad[(y * CELL + x + 1) * 4 + 3] > 128;
      // Emphasize lower & front silhouette edge without heavy top-outline clutter over torso
      if (up || (left && x >= hdX) || (right && x <= shX - 1)) {
        edgePts.push(i);
      }
    }
  }
  for (const i of edgePts) {
    ad[i] = 22; ad[i + 1] = 28; ad[i + 2] = 42; ad[i + 3] = 255;
  }
  ac.putImageData(aid, 0, 0);
  ctx.drawImage(armCv, 0, 0);

  // 6) Classic 16-bit near/far LEG depth-shading swap (keeps all boot toes pointing forward!):
  const legId = ctx.getImageData(0, 0, CELL, CELL);
  const ld = legId.data;
  const yLegTop = 45 + dyBody, yLegBot = Math.min(CELL - 1, 58 + dyBody);
  for (let y = yLegTop; y <= yLegBot; y++) {
    for (let x = 14; x < 50; x++) {
      const i = (y * CELL + x) * 4;
      if (ld[i + 3] < 128) continue;
      const r = ld[i], g = ld[i + 1], b = ld[i + 2];
      if (r + g + b < 100) continue;
      if (x >= ROOT_X + 1) {
        ld[i]     = Math.max(24, Math.round(r * 0.80));
        ld[i + 1] = Math.max(28, Math.round(g * 0.82));
        ld[i + 2] = Math.max(38, Math.round(b * 0.86));
      } else if (x <= ROOT_X - 1) {
        ld[i]     = Math.min(245, Math.round(r * 1.18 + 8));
        ld[i + 1] = Math.min(245, Math.round(g * 1.16 + 6));
        ld[i + 2] = Math.min(245, Math.round(b * 1.12 + 4));
      }
    }
  }
  ctx.putImageData(legId, 0, 0);

  return keepMainComponent64(cv);
}

// EXACT original detectAnchors from tools/build_nara_v2.mjs
function detectAnchors(cellCanvas, poseName) {
  const ctx = cellCanvas.getContext('2d', { willReadFrequently: true });
  const img = ctx.getImageData(0, 0, CELL, CELL);
  const d = img.data;
  const bb = getBBox(img);
  if (!bb) return null;
  const headTop = bb.y;
  const headBot = Math.min(CELL - 1, bb.y + Math.round(bb.h * 0.36));
  let crownSumX = 0, crownCnt = 0;
  let faceSumX = 0, faceSumY = 0, faceCnt = 0;
  let scarfSumX = 0, scarfSumY = 0, scarfCnt = 0;
  let coatSumX = 0, coatSumY = 0, coatCnt = 0, coatMinX = 64, coatMaxX = 0;
  let handCandidates = [];
  for (let y = bb.y; y <= bb.maxY; y++) {
    for (let x = bb.x; x <= bb.maxX; x++) {
      const o = (y * CELL + x) * 4;
      if (d[o + 3] < 128) continue;
      const r = d[o], g = d[o+1], b = d[o+2];
      if (y <= headTop + 6) { crownSumX += x; crownCnt++; }
      const isSkin = (r > 195 && g > 140 && b > 100 && r > g && g > b && (r - b) > 35 && (r - b) < 115);
      if (isSkin) {
        const nearFaceX = Math.abs(x - ROOT_X) <= 8;
        if (y <= headBot + 2 && nearFaceX) { faceSumX += x; faceSumY += y; faceCnt++; }
        else if (y >= bb.y + 4 && y < bb.maxY - 6 && (y > headBot + 2 || Math.abs(x - ROOT_X) > 9)) {
          handCandidates.push({ x, y });
        }
      }
      const isScarf = (r > 150 && g > 55 && g < 130 && b > 45 && b < 115 && r > g * 1.45 && y >= headBot - 4 && y <= bb.y + bb.h * 0.54);
      if (isScarf && x > bb.x + bb.w * 0.22) { scarfSumX += x; scarfSumY += y; scarfCnt++; }
      const isTeal = (b > r + 8 && g > r + 4 && b > 55 && y >= headBot - 2 && y <= bb.y + bb.h * 0.74);
      if (isTeal) {
        coatSumX += x; coatSumY += y; coatCnt++;
        if (x < coatMinX) coatMinX = x; if (x > coatMaxX) coatMaxX = x;
      }
    }
  }
  const headX = Math.round(faceCnt > 6 ? (faceSumX / faceCnt) - 1.5 : (crownCnt > 0 ? crownSumX / crownCnt : ROOT_X));
  const headY = Math.round(headTop + 3);
  const neckX = Math.round(scarfCnt > 4 ? scarfSumX / scarfCnt : headX);
  const neckY = Math.round(scarfCnt > 4 ? scarfSumY / scarfCnt : headTop + 17);
  const torsoX = Math.round(coatCnt > 6 ? coatSumX / coatCnt : neckX);
  const torsoY = Math.round(coatCnt > 6 ? coatSumY / coatCnt : neckY + 7);
  // Stabilized anatomical spine/back anchor: NEVER jumps onto outstretched sleeves or collapses +8px into chest!
  const isCrouchPose = poseName.startsWith('crouch');
  const isDashPose = poseName.startsWith('dash');
  const backX = Math.round(torsoX - (isDashPose ? 7 : 6));
  const backY = Math.round(torsoY + (isCrouchPose ? 0 : 1));
  const pelvisX = Math.round(torsoX), pelvisY = Math.round(torsoY + 7);
  const waistX = Math.round(torsoX - 2), waistY = Math.round(torsoY + 5);
  let handFront = { x: Math.min(58, torsoX + 8), y: torsoY + 3, rot: 0 };
  let handBack  = { x: Math.max(6, torsoX - 8), y: torsoY + 3, rot: 0 };
  if (handCandidates.length > 0) {
    handCandidates.sort((a, b) => a.x - b.x);
    const maxHx = handCandidates[handCandidates.length - 1].x;
    const minHx = handCandidates[0].x;
    const rightSlice = handCandidates.filter(p => p.x >= maxHx - 3);
    const leftSlice  = handCandidates.filter(p => p.x <= minHx + 3);
    handFront.x = Math.round(rightSlice.reduce((s, p) => s + p.x, 0) / rightSlice.length);
    handFront.y = Math.round(rightSlice.reduce((s, p) => s + p.y, 0) / rightSlice.length);
    handBack.x  = Math.round(leftSlice.reduce((s, p) => s + p.x, 0) / leftSlice.length);
    handBack.y  = Math.round(leftSlice.reduce((s, p) => s + p.y, 0) / leftSlice.length);
  }
  let headRot = 0;
  if (poseName.startsWith('dash')) headRot = 0.14;
  else if (poseName.startsWith('brake')) headRot = -0.09;
  else if (poseName.startsWith('hurt')) headRot = -0.16;
  else if (poseName.startsWith('lookup')) headRot = -0.10;
  else if (poseName.startsWith('crouch')) headRot = 0.08;
  return {
    bbox: bb,
    root: { x: ROOT_X, y: FOOT_Y },
    feet: { x: ROOT_X, y: bb.maxY },
    pelvis: { x: pelvisX, y: pelvisY },
    waist: { x: waistX, y: waistY },
    torso: { x: torsoX, y: torsoY },
    back: { x: backX, y: backY, rot: headRot * 0.5 },
    neck: { x: neckX, y: neckY },
    head: { x: headX, y: headY, rot: headRot },
    handBack, handFront,
  };
}

(async () => {
  try {
    const [locImg, actOrigImg, actDashImg] = await Promise.all([
      loadImg('/src/locomotion'),
      loadImg('/src/actionOrig'),
      loadImg('/src/actionDash'),
    ]);

    const loc = imgToCanvas(locImg); chromaKeyBFS(loc.data); loc.ctx.putImageData(loc.data, 0, 0);
    const actOrig = imgToCanvas(actOrigImg); chromaKeyBFS(actOrig.data); actOrig.ctx.putImageData(actOrig.data, 0, 0);
    const actDash = imgToCanvas(actDashImg); chromaKeyBFS(actDash.data); actDash.ctx.putImageData(actDash.data, 0, 0);

    function slice2x4(sheet) {
      const cw = Math.floor(sheet.c.width / 4), ch = Math.floor(sheet.c.height / 2);
      const cells = [];
      for (let r = 0; r < 2; r++) {
        for (let col = 0; col < 4; col++) {
          const x0 = col * cw, y0 = r * ch;
          const bb = getBBox(sheet.data, x0, y0, x0 + cw, y0 + ch);
          cells.push({ r, col, bb, coreCX: bb ? getCoreCenterX(sheet.data, bb) : x0 + cw / 2 });
        }
      }
      return cells;
    }

    const locCells = slice2x4(loc);
    const actOrigCells = slice2x4(actOrig);
    const actDashCells = slice2x4(actDash);

    const locScale = TARGET_STAND_H / locCells[0].bb.h;
    const actOrigScale = TARGET_STAND_H / Math.max(actOrigCells[5].bb.h, actOrigCells[6].bb.h);
    const actDashScale = (TARGET_STAND_H * 0.96) / actDashCells[0].bb.h;

    const F = {};

    // ============================================================
    // 1. RESTORE ALL ORIGINAL APPROVED NARA v2 FRAMES (100% INTACT!)
    // ============================================================
    ['idle_0','idle_1','idle_2','idle_3'].forEach((n, i) => {
      F[n] = bakeCell64(loc.c, locCells[i].bb, locScale, locCells[i].coreCX, FOOT_Y);
    });
    const baseWalkA  = bakeCell64(loc.c, locCells[4].bb, locScale, locCells[4].coreCX, FOOT_Y);
    const basePass   = bakeCell64(loc.c, locCells[5].bb, locScale, locCells[5].coreCX, FOOT_Y);
    const baseRunA   = bakeCell64(loc.c, locCells[6].bb, locScale, locCells[6].coreCX, FOOT_Y);
    const baseRunAir = bakeCell64(loc.c, locCells[7].bb, locScale, locCells[7].coreCX, FOOT_Y - 1);

    const origActNames = ['jump_start','ascend','fall','land','dash_orig','brake','turn','wall'];
    origActNames.forEach((n, i) => {
      const footT = (n === 'ascend' || n === 'fall') ? FOOT_Y - 3 : FOOT_Y;
      F[n] = bakeCell64(actOrig.c, actOrigCells[i].bb, actOrigScale, actOrigCells[i].coreCX, footT);
    });

    // Exact original derived frames (idle/crouch/hurt/recover/interact/talk/lookup/victory)
    F.crouch_0  = makeDerivedFrame(F.jump_start, 'crouch_0');
    F.crouch_1  = makeDerivedFrame(F.land,       'crouch_1');
    F.hurt      = makeDerivedFrame(F.brake,      'hurt');
    F.recover   = makeDerivedFrame(F.land,       'recover');
    F.interact  = makeDerivedFrame(F.idle_1,     'interact');
    F.talk_0    = makeDerivedFrame(F.idle_0,     'talk_0');
    F.talk_1    = makeDerivedFrame(F.idle_1,     'talk_1');
    F.lookup    = makeDerivedFrame(F.idle_0,     'lookup');
    F.victory_0 = makeDerivedFrame(F.idle_1,     'victory_0');
    F.victory_1 = makeDerivedFrame(F.ascend,     'victory_1');

    // ============================================================
    // 2. ISOLATED UPGRADE ONLY FOR: WALK (6f), RUN (6f), DASH (3f)
    //    • 100% grounded foot line (maxY <= FOOT_Y = 58, zero sinking!)
    //    • Clean contralateral arm swing (no heavy blob, no double hand!)
    //    • Cohesive athletic passing frames (no compressed vertical snap!)
    // ============================================================
    // Dedicated 6-frame grounded WALK (moderate, calm, clearly distinct from run)
    F.walk_0 = baseWalkA;
    F.walk_1 = makeGroundedAbsorbFrame(baseWalkA);
    F.walk_2 = basePass;
    F.walk_3 = buildContralateralOppositeFrame(baseWalkA, 'walk', false, 'peak');
    F.walk_4 = buildContralateralOppositeFrame(baseWalkA, 'walk', true,  'mid');
    F.walk_5 = makeRunPassingFrame(basePass, true); // subtle opposite leg tint, grounded at FOOT_Y=58

    // Dedicated 6-frame controlled athletic RUN (smooth forward momentum, zero 3px bounce!)
    F.run_0 = baseRunA;
    F.run_1 = baseRunAir;
    F.run_2 = makeRunPassingFrame(basePass, false);
    F.run_3 = buildContralateralOppositeFrame(baseRunA, 'run', false, 'peak');
    F.run_4 = buildContralateralOppositeFrame(baseRunAir, 'run', false, 'mid');
    F.run_5 = makeRunPassingFrame(basePass, true);

    // Dedicated 3-frame directional DASH (launch -> speed streak -> clean grounded recovery)
    F.dash_0 = bakeCell64(actDash.c, actDashCells[5].bb, actDashScale, actDashCells[5].coreCX, FOOT_Y, 1, 0);
    F.dash_1 = bakeCell64(actDash.c, actDashCells[6].bb, actDashScale, actDashCells[6].coreCX, FOOT_Y - 1, 2, 0);
    F.dash_2 = F.dash_orig; // grounded at FOOT_Y=58 for seamless exit into run/idle

    // ============================================================
    // 3. PACK 9x4 = 36 CELLS KEEPING ALL 27 ORIGINAL POSITIONS ON ROWS 0..2!
    //    (Rows 0..2 = y: 0, 64, 128 — 100% compatible with original 576x192 layout!)
    //    (Row 3 = y: 192 — extra walk_0..5, run_4..5, dash_2)
    // ============================================================
    const frameOrder = [
      // Row 0 (0..8) — IDENTICAL indices to original build_nara_v2.mjs!
      'idle_0','idle_1','idle_2','idle_3',
      'run_0','run_1','run_2','run_3',
      'jump_start',
      // Row 1 (9..17) — IDENTICAL indices to original build_nara_v2.mjs!
      'ascend','fall','land',
      'dash_0','dash_1','brake','turn','wall',
      'crouch_0',
      // Row 2 (18..26) — IDENTICAL indices to original build_nara_v2.mjs!
      'crouch_1','hurt','recover',
      'interact','talk_0','talk_1','lookup',
      'victory_0','victory_1',
      // Row 3 (27..35) — Isolated new walk_0..5 + run_4..5 + dash_2
      'walk_0','walk_1','walk_2','walk_3','walk_4','walk_5',
      'run_4','run_5','dash_2',
    ];

    const COLS = 9, ROWS = 4;
    const sheet = document.createElement('canvas');
    sheet.width = COLS * CELL;
    sheet.height = ROWS * CELL;
    const sctx = sheet.getContext('2d');
    sctx.imageSmoothingEnabled = false;

    const framesMeta = {};
    let nonEmptyCount = 0;
    frameOrder.forEach((name, idx) => {
      const col = idx % COLS, row = Math.floor(idx / COLS);
      const fc = F[name];
      if (!fc) throw new Error('Missing frame canvas: ' + name);
      sctx.drawImage(fc, col * CELL, row * CELL);
      const anchors = detectAnchors(fc, name);
      if (!anchors) throw new Error('Empty frame detected: ' + name);
      nonEmptyCount++;
      framesMeta[name] = {
        index: idx,
        x: col * CELL,
        y: row * CELL,
        w: CELL,
        h: CELL,
        anchors,
      };
    });

    const atlas = {
      version: '3.3',
      cellWidth: CELL,
      cellHeight: CELL,
      root: { x: ROOT_X, y: FOOT_Y },
      drawScale: 0.85,
      standingHeightPx: TARGET_STAND_H,
      sheetCols: COLS,
      sheetRows: ROWS,
      animations: {
        // RESTORED ORIGINAL NON-LOCOMOTION ANIMATIONS (exact match to build_nara_v2.mjs)
        idle:     { frames: ['idle_0','idle_0','idle_1','idle_1','idle_2','idle_3','idle_0','idle_0'], fps: 4.5, loop: true },
        brake:    { frames: ['brake'], fps: 10, loop: false },
        turn:     { frames: ['turn'], fps: 10, loop: false },
        jump:     { frames: ['jump_start','ascend'], fps: 12, loop: false },
        ascend:   { frames: ['ascend'], fps: 8, loop: true },
        djump:    { frames: ['ascend','fall'], fps: 10, loop: false },
        fall:     { frames: ['fall'], fps: 8, loop: true },
        land:     { frames: ['land'], fps: 10, loop: false },
        wall:     { frames: ['wall'], fps: 6, loop: true },
        crouch:   { frames: ['crouch_0','crouch_1'], fps: 5, loop: true },
        hurt:     { frames: ['hurt'], fps: 8, loop: false },
        recover:  { frames: ['recover','idle_0'], fps: 6, loop: false },
        interact: { frames: ['interact','idle_1'], fps: 4, loop: true },
        talk:     { frames: ['talk_0','talk_1','idle_1','talk_1'], fps: 6, loop: true },
        lookup:   { frames: ['lookup'], fps: 4, loop: true },
        victory:  { frames: ['victory_0','victory_1'], fps: 5, loop: true },
        // ISOLATED UPGRADED WALK, RUN & DASH
        walk:     { frames: ['walk_0','walk_1','walk_2','walk_3','walk_4','walk_5'], fps: 8.5, loop: true },
        run:      { frames: ['run_0','run_1','run_2','run_3','run_4','run_5'], fps: 12, loop: true },
        dash:     { frames: ['dash_0','dash_1','dash_1','dash_2'], fps: 14, loop: false },
      },
      accessories: OLD_ATLAS.accessories,
      objects: OLD_ATLAS.objects,
      frames: framesMeta,
    };

    // Render complete 36-frame Visual QA Contact Sheet (EVERY single frame labeled + ground line!)
    const qaW = COLS * 96 + 24, qaH = ROWS * 102 + 56;
    const qa = document.createElement('canvas');
    qa.width = qaW; qa.height = qaH;
    const q = qa.getContext('2d');
    q.imageSmoothingEnabled = false;
    q.fillStyle = '#0f1621'; q.fillRect(0, 0, qaW, qaH);
    q.fillStyle = '#f2dfb8'; q.font = 'bold 13px monospace';
    q.fillText('NARA v3.1 REPAIR QA — ALL 36 FRAMES (ROWS 0-2 RESTORED EXACT ORIGINAL v2 | ROW 3 ISOLATED WALK/RUN/DASH)', 16, 26);

    frameOrder.forEach((name, idx) => {
      const col = idx % COLS, row = Math.floor(idx / COLS);
      const bx = 14 + col * 96, by = 44 + row * 102;
      const isUpgraded = name.startsWith('walk_') || name.startsWith('run_') || name.startsWith('dash_');
      q.fillStyle = isUpgraded ? '#1a2736' : '#18202c';
      q.fillRect(bx, by, 86, 90);
      q.strokeStyle = isUpgraded ? '#69b8c8' : '#354458';
      q.strokeRect(bx + 0.5, by + 0.5, 85, 89);
      q.fillStyle = '#4c6078';
      q.fillRect(bx + 6, by + 10 + FOOT_Y, 74, 1);
      q.drawImage(F[name], bx + 11, by + 10);
      q.fillStyle = isUpgraded ? '#8ce4f0' : '#d6e2f0';
      q.font = '10px monospace';
      q.fillText(name, bx + 5, by + 84);
    });

    window.__RES__ = {
      naraSheet: sheet.toDataURL('image/png'),
      atlas,
      qaSheet: qa.toDataURL('image/png'),
      report: {
        sheetSize: [sheet.width, sheet.height],
        nonEmptyCount,
        totalFrames: frameOrder.length,
        restoredCount: 21,
        upgradedWalkRunDash: 15,
      },
    };
    window.__DONE__ = true;
  } catch (err) {
    window.__ERR__ = String(err && err.stack || err);
  }
})();
</script></body></html>`;

run().catch(err => { console.error(err); process.exit(1); });
