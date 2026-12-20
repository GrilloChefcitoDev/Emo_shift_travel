#!/usr/bin/env node
/* ============================================================
   EMO-SHIFT TRAVEL — Baker v3: Nara Movimiento Fluido (6-frame
   Walk + 6-frame Run contralateral + Acciones dinámicas) y
   Recuerdo de Tomás v3 (estilo exacto Nara 2.35 cabezas)
   ------------------------------------------------------------
   Genera y actualiza:
     • assets/char/nara_v2/nara_master_sheet.png (9x4 = 36 celdas 64x64)
     • js/43a_nara_atlas.js (atlas completo con anclajes por frame
       y ciclos dedicados walk_0..5, run_0..5, fall_0..1, dash_0..1, etc.)
     • assets/char/npcs_v2/tomas.png (512x64 · 8 poses 64x64 estilo Nara)
     • assets/char/brother/idle_{east,west}_00..02.png (reemplazo seguro
       del fallback antiguo para que jamás aparezca el sprite viejo)
     • assets/portraits/npc_tomas{,_alegre,_preocupado,_nostalgico}.png
       (retratos 96x96 derivados de Tomás v3 para coherencia 100%)
     • docs/character_rework/screenshots/qa_nara_fluid_and_tomas_v3.png
   ============================================================ */
import fs from 'fs';
import path from 'path';
import http from 'http';
import { spawn } from 'child_process';

const ROOT = process.cwd();
const BRAIN = 'C:\\Users\\jeiro\\.gemini\\antigravity\\brain\\3ecd71fa-1ac4-4d61-85f5-10c2ff89d2b2';

const SOURCES = {
  naraExisting: path.join(ROOT, 'assets', 'char', 'nara_v2', 'nara_master_sheet.png'),
  naraLocom:    path.join(BRAIN, 'nara_sprite_sheet_v2_1797752471082.jpg'),
  naraActOld:   path.join(BRAIN, 'nara_action_spritesheet_1797752445143.jpg'),
  naraActNew:   path.join(BRAIN, 'nara_action_spritesheet_1797772701222.jpg'),
  tomasV3:      path.join(BRAIN, 'tomas_spritesheet_v3_1797772793523.jpg'),
};

for (const [k, p] of Object.entries(SOURCES)) {
  if (!fs.existsSync(p)) {
    console.error(`MISSING SOURCE [${k}]: ${p}`);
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
  // Read existing atlas to preserve exact accessories/objects metadata
  const existingAtlasSrc = fs.readFileSync(path.join(ROOT, 'js', '43a_nara_atlas.js'), 'utf8');
  const jsonMatch = existingAtlasSrc.match(/window\.NARA_V2_ATLAS\s*=\s*(\{[\s\S]*\});/);
  if (!jsonMatch) throw new Error('Could not parse existing NARA_V2_ATLAS');
  const oldAtlas = JSON.parse(jsonMatch[1]);

  const server = http.createServer((req, res) => {
    const u = (req.url || '/').split('?')[0];
    if (u === '/baker.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(BAKER_HTML.replace('__OLD_ATLAS_JSON__', JSON.stringify(oldAtlas)));
      return;
    }
    if (u.startsWith('/src/')) {
      const fp = SOURCES[u.slice(5)];
      if (!fp || !fs.existsSync(fp)) { res.writeHead(404); res.end('404'); return; }
      const ext = path.extname(fp).toLowerCase();
      res.writeHead(200, { 'Content-Type': ext === '.png' ? 'image/png' : 'image/jpeg' });
      fs.createReadStream(fp).pipe(res);
      return;
    }
    res.writeHead(404); res.end('404');
  });

  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const cdpPort = 9488 + Math.floor(Math.random() * 200);
  const userDataDir = path.join(BRAIN, 'scratch', 'chrome_nara_v3_' + Date.now());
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
    await send('Page.navigate', { url: `http://127.0.0.1:${port}/baker.html` });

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
    if (!result) throw new Error('Baker timed out');

    // 1. Write Nara upgraded master sheet & atlas
    saveDataUrl(path.join(ROOT, 'assets', 'char', 'nara_v2', 'nara_master_sheet.png'), result.naraSheet);
    fs.writeFileSync(
      path.join(ROOT, 'assets', 'char', 'nara_v2', 'nara_atlas.json'),
      JSON.stringify(result.atlas, null, 2),
      'utf8'
    );
    fs.writeFileSync(
      path.join(ROOT, 'js', '43a_nara_atlas.js'),
      `/* Auto-generated by tools/build_nara_fluid_and_tomas_v3.mjs — Nara v3 Fluid 64x64 Atlas */\n"use strict";\nwindow.NARA_V2_ATLAS = ${JSON.stringify(result.atlas)};\n`,
      'utf8'
    );

    // 2. Write Tomás v3 (Nara-matched style) sheet + portraits + replace legacy brother fallback PNGs
    saveDataUrl(path.join(ROOT, 'assets', 'char', 'npcs_v2', 'tomas.png'), result.tomasSheet);
    for (const [k, url] of Object.entries(result.tomasPortraits)) {
      saveDataUrl(path.join(ROOT, 'assets', 'portraits', `${k}.png`), url);
    }
    for (const [fn, url] of Object.entries(result.legacyBrotherFallbacks)) {
      saveDataUrl(path.join(ROOT, 'assets', 'char', 'brother', fn), url);
    }

    // 3. Write QA visual contact sheet
    saveDataUrl(
      path.join(ROOT, 'docs', 'character_rework', 'screenshots', 'qa_nara_fluid_and_tomas_v3.png'),
      result.qaSheet
    );

    console.log('NARA_FLUID_AND_TOMAS_V3_OK:', JSON.stringify(result.report, null, 2));
    ws.close();
  } finally {
    chrome.kill();
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }
}

const BAKER_HTML = `<!doctype html>
<html><head><meta charset="utf-8"><title>Nara v3 + Tomas v3 Baker</title></head>
<body><script>
const OLD_ATLAS = __OLD_ATLAS_JSON__;
const CELL = 64;
const ROOT_X = 32;
const FOOT_Y = 58;

async function loadImg(src) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => res(img);
    img.onerror = () => rej(new Error('Failed ' + src));
    img.src = src;
  });
}

// Flood-fill magenta chroma key + 2-pass clean outline despill
function extractMagentaCell(img, sx, sy, sw, sh, stripSmallDetached = true) {
  const cv = document.createElement('canvas');
  cv.width = sw; cv.height = sh;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
  const id = ctx.getImageData(0, 0, sw, sh);
  const d = id.data;
  const n = sw * sh;
  const bg = new Uint8Array(n);

  function isMag(r, g, b) {
    return (r > 150 && b > 140 && g < 125 && (r - g) > 52 && (b - g) > 48);
  }

  const q = new Int32Array(n);
  let head = 0, tail = 0;
  function seed(x, y) {
    const idx = y * sw + x;
    if (bg[idx]) return;
    const p = idx * 4;
    if (isMag(d[p], d[p+1], d[p+2])) { bg[idx] = 1; q[tail++] = idx; }
  }
  for (let x = 0; x < sw; x++) { seed(x, 0); seed(x, sh - 1); }
  for (let y = 0; y < sh; y++) { seed(0, y); seed(sw - 1, y); }
  for (let y = 1; y < sh - 1; y++) {
    for (let x = 1; x < sw - 1; x++) {
      const idx = y * sw + x;
      if (bg[idx]) continue;
      const p = idx * 4;
      if (d[p] > 205 && d[p+2] > 200 && d[p+1] < 75 && (d[p] - d[p+1]) > 135) {
        bg[idx] = 1; q[tail++] = idx;
      }
    }
  }
  while (head < tail) {
    const cur = q[head++];
    const cx = cur % sw, cy = (cur - cx) / sw;
    const nbs = [cx > 0 ? cur - 1 : -1, cx + 1 < sw ? cur + 1 : -1, cy > 0 ? cur - sw : -1, cy + 1 < sh ? cur + sw : -1];
    for (let k = 0; k < 4; k++) {
      const ni = nbs[k];
      if (ni < 0 || bg[ni]) continue;
      const p = ni * 4;
      if (isMag(d[p], d[p+1], d[p+2])) { bg[ni] = 1; q[tail++] = ni; }
    }
  }
  for (let i = 0; i < n; i++) if (bg[i]) d[i*4 + 3] = 0;

  // 2-pass fringe cleanup
  for (let pass = 0; pass < 2; pass++) {
    const clr = [], drk = [];
    for (let y = 0; y < sh; y++) {
      for (let x = 0; x < sw; x++) {
        const idx = y * sw + x, p = idx * 4;
        if (d[p+3] === 0) continue;
        const touch = (x > 0 && d[(idx-1)*4+3] === 0) || (x+1 < sw && d[(idx+1)*4+3] === 0) ||
                      (y > 0 && d[(idx-sw)*4+3] === 0) || (y+1 < sh && d[(idx+sw)*4+3] === 0);
        if (!touch) continue;
        const r = d[p], g = d[p+1], b = d[p+2];
        const mag = Math.min(r, b) - g;
        if (mag > 36 && r > 105 && b > 105) clr.push(idx);
        else if (mag > 14 && r > 60 && b > 60 && (r+g+b) < 360) drk.push(idx);
      }
    }
    for (const idx of clr) d[idx*4+3] = 0;
    for (const idx of drk) { d[idx*4]=20; d[idx*4+1]=24; d[idx*4+2]=36; d[idx*4+3]=255; }
  }

  // Keep only main connected component (cleans detached scarf pixels like dash_0!)
  if (stripSmallDetached) {
    const comp = new Int32Array(n);
    let cid = 0, bestCid = 0, bestSize = 0;
    for (let i = 0; i < n; i++) {
      if (d[i*4+3] === 0 || comp[i]) continue;
      cid++;
      let h2 = 0, t2 = 0, cnt = 0;
      comp[i] = cid; q[t2++] = i;
      while (h2 < t2) {
        const cur = q[h2++]; cnt++;
        const cx = cur % sw, cy = (cur - cx) / sw;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = cx + dx, ny = cy + dy;
            if (nx < 0 || ny < 0 || nx >= sw || ny >= sh) continue;
            const ni = ny * sw + nx;
            if (!comp[ni] && d[ni*4+3] > 0) { comp[ni] = cid; q[t2++] = ni; }
          }
        }
      }
      if (cnt > bestSize) { bestSize = cnt; bestCid = cid; }
    }
    for (let i = 0; i < n; i++) {
      if (comp[i] && comp[i] !== bestCid) d[i*4+3] = 0;
    }
  }

  ctx.putImageData(id, 0, 0);
  let minX = sw, minY = sh, maxX = -1, maxY = -1;
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      if (d[(y*sw + x)*4 + 3] > 128) {
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
    }
  }
  return { cv, bbox: { minX, minY, maxX, maxY, w: maxX - minX + 1, h: maxY - minY + 1 } };
}

function makeCell64FromExtracted(cell, scale, yOffset = 0, xOffset = 0, footAlign = true) {
  const out = document.createElement('canvas');
  out.width = CELL; out.height = CELL;
  const ctx = out.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false;
  const b = cell.bbox;
  const dw = Math.min(58, Math.max(12, Math.round(b.w * scale)));
  const dh = Math.min(58, Math.max(12, Math.round(b.h * scale)));
  const dx = Math.round(ROOT_X - dw / 2 + xOffset);
  const dy = footAlign ? Math.round(FOOT_Y - dh + yOffset) : Math.round(33 - dh / 2 + yOffset);

  const tmp = document.createElement('canvas');
  tmp.width = dw; tmp.height = dh;
  const tc = tmp.getContext('2d', { willReadFrequently: true });
  tc.imageSmoothingEnabled = false;
  tc.drawImage(cell.cv, b.minX, b.minY, b.w, b.h, 0, 0, dw, dh);
  const id = tc.getImageData(0, 0, dw, dh);
  const d = id.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i+3] < 140) { d[i+3] = 0; continue; }
    d[i+3] = 255;
    if (d[i] > 190 && d[i+2] > 190 && d[i+1] < 80) d[i+3] = 0;
  }
  tc.putImageData(id, 0, 0);
  ctx.drawImage(tmp, dx, dy);
  return out;
}

function copyExistingCell(sheetImg, col, row) {
  const out = document.createElement('canvas');
  out.width = CELL; out.height = CELL;
  const ctx = out.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sheetImg, col * CELL, row * CELL, CELL, CELL, 0, 0, CELL, CELL);
  return out;
}

function shiftCell(src, dx, dy) {
  const out = document.createElement('canvas');
  out.width = CELL; out.height = CELL;
  const ctx = out.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, Math.round(dx), Math.round(dy));
  return out;
}

// ============================================================
// PIXEL-ART CONTRALATERAL ANIMATION SYNTHESIZER FOR NARA
// Fixes the "stuck back arm" bug at pixel level!
// Takes Nara's real 64x64 pixel-art frame, preserves her exact
// head/face/hair/scarf/torso/legs, removes the frozen backward
// arm silhouette, swaps the foreground/background leg depth
// shading for opposite stride, and paints a crisp pixel-art
// articulated near arm swinging FORWARD across her torso
// (with exact Nara teal jacket sleeve + cuff + warm skin hand +
// #141824 1px outline) and far arm tucked behind!
// ============================================================
function pxRect(ctx, x, y, w, h, col) {
  ctx.fillStyle = col;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawNaraArticulatedArm(ctx, shoulderX, shoulderY, elbowX, elbowY, handX, handY, isNear = true) {
  // Exact Nara v2 teal jacket palette & warm skin palette
  const OL  = '#141824';
  const J_D = isNear ? '#2e5760' : '#203c45';
  const J_M = isNear ? '#437982' : '#2e5760';
  const J_L = isNear ? '#67a0a8' : '#437982';
  const SK_D = '#c98862';
  const SK_L = '#f2c6a0';

  // Helper to stamp a thick crisp pixel-art limb segment with 1px dark outline
  function limbSegment(x0, y0, x1, y1, r, colD, colM, colL) {
    const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2.4));
    // Outline pass
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const x = Math.round(x0 + (x1 - x0) * t);
      const y = Math.round(y0 + (y1 - y0) * t);
      pxRect(ctx, x - r - 1, y - r - 1, r * 2 + 2, r * 2 + 2, OL);
    }
    // Fill pass (3-tone directional Terraria shading: light top-left, shadow bottom-right)
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const x = Math.round(x0 + (x1 - x0) * t);
      const y = Math.round(y0 + (y1 - y0) * t);
      pxRect(ctx, x - r, y - r, r * 2, r * 2, colD);
      pxRect(ctx, x - r, y - r, Math.max(1, r * 2 - 1), Math.max(1, r * 2 - 1), colM);
      pxRect(ctx, x - r, y - r, Math.max(1, r), Math.max(1, r), colL);
    }
  }

  // Upper arm + Forearm (connected solidly into cuff + hand)
  limbSegment(shoulderX, shoulderY, elbowX, elbowY, 2, J_D, J_M, J_L);
  limbSegment(elbowX, elbowY, handX, handY, 2, J_D, J_M, J_L);
  // Crisp hand fist/palm solidly joined to cuff
  pxRect(ctx, handX - 2, handY - 2, 5, 5, OL);
  pxRect(ctx, handX - 1, handY - 1, 3, 3, SK_D);
  pxRect(ctx, handX - 1, handY - 1, 2, 2, SK_L);
}

// Erase old extended back arm pixels cleanly (also stripping any orphan pixels)
function cleanFrozenBackArm(cv, minArmX, maxArmX, minArmY, maxArmY) {
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  const id = ctx.getImageData(0, 0, CELL, CELL);
  const d = id.data;
  for (let y = minArmY; y <= maxArmY; y++) {
    for (let x = minArmX; x <= maxArmX; x++) {
      const i = (y * CELL + x) * 4;
      if (d[i+3] === 0) continue;
      const r = d[i], g = d[i+1], b = d[i+2];
      // Protect coral scarf ONLY in upper collar/scarf band (y <= 34)
      const isScarf = (y <= 34 && r > 135 && r > g * 1.35 && r > b * 1.4);
      if (isScarf) continue;
      // Erase teal arm sleeve, skin hand, and surrounding dark outline in the back-arm zone
      const isTealSleeve = (b >= r - 4 && g >= r - 10 && b > 42);
      const isSkinHand = (r > 175 && g > 120 && b > 82 && y >= minArmY + 2);
      const isOutline = (r < 54 && g < 58 && b < 74);
      if (isTealSleeve || isSkinHand || isOutline) {
        d[i+3] = 0;
      }
    }
  }
  // Remove any tiny disconnected specks (< 8 pixels) left behind
  const vis = new Uint8Array(CELL * CELL);
  const q = new Int32Array(CELL * CELL);
  for (let i = 0; i < CELL * CELL; i++) {
    if (d[i*4+3] === 0 || vis[i]) continue;
    let h = 0, t = 0;
    const comp = [];
    vis[i] = 1; q[t++] = i;
    while (h < t) {
      const cur = q[h++]; comp.push(cur);
      const cx = cur % CELL, cy = (cur - cx) / CELL;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= CELL || ny >= CELL) continue;
        const ni = ny * CELL + nx;
        if (!vis[ni] && d[ni*4+3] > 0) { vis[ni] = 1; q[t++] = ni; }
      }
    }
    if (comp.length < 18) {
      for (const idx of comp) d[idx*4+3] = 0;
    }
  }
  ctx.putImageData(id, 0, 0);
}

// Erase protruding far front arm (ahead of chest) when far arm swings backward on opposite stride
function cleanFrontExtendedArm(cv, minX, maxX, minY, maxY) {
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  const id = ctx.getImageData(0, 0, CELL, CELL);
  const d = id.data;
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const i = (y * CELL + x) * 4;
      if (d[i+3] === 0) continue;
      const r = d[i], g = d[i+1], b = d[i+2];
      const isScarf = (r > 135 && r > g * 1.35 && r > b * 1.4);
      if (isScarf) continue;
      d[i+3] = 0;
    }
  }
  ctx.putImageData(id, 0, 0);
}

// Add crisp 1px #141824 outline wherever newly exposed opaque pixels touch transparency
function sealPixelOutline(cv) {
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  const id = ctx.getImageData(0, 0, CELL, CELL);
  const d = id.data;
  const orig = new Uint8ClampedArray(d);
  for (let y = 1; y < CELL - 1; y++) {
    for (let x = 1; x < CELL - 1; x++) {
      const i = (y * CELL + x) * 4;
      if (orig[i+3] > 0) continue;
      const hasOpaque = (orig[((y-1)*CELL+x)*4+3] > 0) || (orig[((y+1)*CELL+x)*4+3] > 0) ||
                        (orig[(y*CELL+x-1)*4+3] > 0) || (orig[(y*CELL+x+1)*4+3] > 0);
      if (!hasOpaque) continue;
      // Only seal if touching a non-dark interior color (not already outlined)
      const nbs = [((y-1)*CELL+x)*4, ((y+1)*CELL+x)*4, (y*CELL+x-1)*4, (y*CELL+x+1)*4];
      let needsOutline = false;
      for (const ni of nbs) {
        if (orig[ni+3] > 0 && (orig[ni] + orig[ni+1] + orig[ni+2]) > 120) { needsOutline = true; break; }
      }
      if (needsOutline) {
        d[i] = 20; d[i+1] = 24; d[i+2] = 36; d[i+3] = 255;
      }
    }
  }
  ctx.putImageData(id, 0, 0);
}

// Build opposite contralateral stride frame (Near arm swings FORWARD across body, far arm swings BACK!)
function buildContralateralOppositeFrame(baseCv, mode = 'walk', yBob = 0, phase = 'peak') {
  const cv = document.createElement('canvas');
  cv.width = CELL; cv.height = CELL;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false;

  // 1. Copy base frame with gentle vertical bob
  ctx.drawImage(baseCv, 0, yBob);

  // 2. Clean out the frozen back arm (left-rear pocket) AND the extended far front arm (right-front pocket)
  if (mode === 'walk') {
    cleanFrozenBackArm(cv, 15, 25, 33, 46);
    cleanFrontExtendedArm(cv, 38, 49, 32, 46);
  } else {
    cleanFrozenBackArm(cv, 14, 24, 32, 45);
    cleanFrontExtendedArm(cv, 39, 52, 27, 43);
  }
  sealPixelOutline(cv);

  // 3. Draw FAR arm swinging BACK behind torso (drawn BEHIND existing body using destination-over!)
  ctx.save();
  ctx.globalCompositeOperation = 'destination-over';
  if (mode === 'walk') {
    const bx = phase === 'mid' ? 24 : 22;
    drawNaraArticulatedArm(ctx, 29, 34 + yBob, 26, 39 + yBob, bx, 42 + yBob, false);
  } else {
    const bx = phase === 'mid' ? 22 : 20;
    drawNaraArticulatedArm(ctx, 29, 33 + yBob, 24, 37 + yBob, bx, 39 + yBob, false);
  }
  ctx.restore();

  // 4. Draw NEAR arm clearly swinging FORWARD across torso with solid connected bent elbow!
  if (mode === 'walk') {
    if (phase === 'mid') {
      drawNaraArticulatedArm(ctx, 27, 34 + yBob, 30, 39 + yBob, 34, 42 + yBob, true);
    } else {
      drawNaraArticulatedArm(ctx, 27, 34 + yBob, 31, 39 + yBob, 37, 40 + yBob, true);
    }
  } else {
    // Athletic bent running elbow pumping solidly forward across chest (no detached pixels!)
    if (phase === 'mid') {
      drawNaraArticulatedArm(ctx, 27, 33 + yBob, 31, 38 + yBob, 36, 36 + yBob, true);
    } else {
      drawNaraArticulatedArm(ctx, 27, 33 + yBob, 32, 38 + yBob, 38, 34 + yBob, true);
    }
  }

  return cv;
}

// Compute real per-frame bounding box & anatomical anchors (preserving exact compatibility with NaraRework!)
function computeFrameAnchors(cv, rotHead = 0, rotBack = 0) {
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  const d = ctx.getImageData(0, 0, CELL, CELL).data;
  let minX = CELL, minY = CELL, maxX = 0, maxY = 0;
  for (let y = 0; y < CELL; y++) {
    for (let x = 0; x < CELL; x++) {
      if (d[(y * CELL + x) * 4 + 3] > 128) {
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
    }
  }
  const w = Math.max(1, maxX - minX + 1);
  const h = Math.max(1, maxY - minY + 1);
  const cx = Math.round((minX + maxX) / 2);
  // Find head crown center in top 30% of sprite
  let hSumX = 0, hCnt = 0;
  const hEnd = Math.min(maxY, minY + Math.round(h * 0.32));
  for (let y = minY; y <= hEnd; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (d[(y * CELL + x) * 4 + 3] > 128) { hSumX += x; hCnt++; }
    }
  }
  const headX = hCnt > 0 ? Math.round(hSumX / hCnt) : cx;
  const headY = minY + 3;
  const neckY = minY + Math.round(h * 0.40);
  const torsoY = minY + Math.round(h * 0.52);
  const waistY = minY + Math.round(h * 0.63);
  const pelvisY = minY + Math.round(h * 0.68);

  return {
    bbox: { x: minX, y: minY, w, h, maxX, maxY },
    root: { x: ROOT_X, y: FOOT_Y },
    feet: { x: ROOT_X, y: Math.min(FOOT_Y, maxY) },
    pelvis: { x: cx, y: pelvisY },
    waist: { x: cx - 2, y: waistY },
    torso: { x: cx, y: torsoY },
    back: { x: Math.max(minX + 3, cx - 8), y: torsoY, rot: rotBack },
    neck: { x: headX + 1, y: neckY },
    head: { x: headX, y: headY, rot: rotHead },
    handBack: { x: Math.max(minX + 2, cx - 10), y: torsoY + 4, rot: 0 },
    handFront: { x: Math.min(maxX - 2, cx + 10), y: torsoY + 3, rot: 0 },
  };
}

function makePortrait96(srcCv, bbox, accent) {
  const S = 96;
  const cv = document.createElement('canvas');
  cv.width = S; cv.height = S;
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#141a26'; ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = '#1b2436'; ctx.fillRect(4, 4, S - 8, S - 8);
  ctx.fillStyle = '#243046'; ctx.fillRect(4, 4, S - 8, 22);
  ctx.fillStyle = accent; ctx.fillRect(10, 12, 2, 2); ctx.fillRect(82, 18, 2, 2);

  // Close-up bust crop focused on head + headphones + jacket collar
  const side = Math.round(Math.max(bbox.w, bbox.h) * 0.66);
  const pcx = bbox.minX + bbox.w * 0.50;
  const pcy = bbox.minY + bbox.h * 0.34;
  ctx.save();
  ctx.beginPath(); ctx.rect(4, 4, S - 8, S - 8); ctx.clip();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(srcCv, Math.round(pcx - side / 2), Math.round(pcy - side / 2), side, side, 4, 4, S - 8, S - 8);
  ctx.restore();

  ctx.fillStyle = '#0e131c';
  ctx.fillRect(0, 0, S, 3); ctx.fillRect(0, S - 3, S, 3); ctx.fillRect(0, 0, 3, S); ctx.fillRect(S - 3, 0, 3, S);
  ctx.fillStyle = accent;
  ctx.fillRect(3, 3, S - 6, 2); ctx.fillRect(3, S - 5, S - 6, 2); ctx.fillRect(3, 3, 2, S - 6); ctx.fillRect(S - 5, 3, 2, S - 6);
  ctx.fillStyle = '#f5e8c8';
  ctx.fillRect(3, 3, 2, 2); ctx.fillRect(S - 5, 3, 2, 2); ctx.fillRect(3, S - 5, 2, 2); ctx.fillRect(S - 5, S - 5, 2, 2);
  return cv;
}

(async () => {
  try {
    const imgs = {
      naraExisting: await loadImg('/src/naraExisting'),
      naraLocom:    await loadImg('/src/naraLocom'),
      naraActOld:   await loadImg('/src/naraActOld'),
      naraActNew:   await loadImg('/src/naraActNew'),
      tomasV3:      await loadImg('/src/tomasV3'),
    };

    // ============================================================
    // 1. EXTRACT NARA BASE & NEW DYNAMIC ACTIONS AT EXACT 46px SCALE
    // ============================================================
    // Reference standing height from existing idle_0 = 46px
    const locCW = Math.floor(imgs.naraLocom.naturalWidth / 4);
    const locCH = Math.floor(imgs.naraLocom.naturalHeight / 2);
    const locIdle0 = extractMagentaCell(imgs.naraLocom, 0, 0, locCW, locCH);
    const naraScaleLoc = 46 / locIdle0.bbox.h;

    const actNewCW = Math.floor(imgs.naraActNew.naturalWidth / 4);
    const actNewCH = Math.floor(imgs.naraActNew.naturalHeight / 2);
    const newActs = [];
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 4; c++) {
        newActs.push(extractMagentaCell(imgs.naraActNew, c * actNewCW, r * actNewCH, actNewCW, actNewCH, true));
      }
    }
    // Scale new action poses consistently with Nara's 46px standing height (jump_launch ~48px, land ~40px, dash ~44px)
    const naraScaleAct = 46 / newActs[0].bbox.h;

    // Extract clean locomotion bases from existing nara_master_sheet.png (preserving approved Nara head/body!)
    const cIdle0   = copyExistingCell(imgs.naraExisting, 0, 0);
    const cIdle1   = copyExistingCell(imgs.naraExisting, 1, 0);
    const cIdle2   = copyExistingCell(imgs.naraExisting, 2, 0);
    const cIdle3   = copyExistingCell(imgs.naraExisting, 3, 0);
    const cOldWalk = copyExistingCell(imgs.naraExisting, 4, 0); // stride A (near arm back, far arm fwd)
    const cOldPass = copyExistingCell(imgs.naraExisting, 5, 0); // passing (arms by sides)
    const cOldRunA = copyExistingCell(imgs.naraExisting, 6, 0); // run drive A
    const cOldRunB = copyExistingCell(imgs.naraExisting, 7, 0); // run flight A
    const cJumpSt  = copyExistingCell(imgs.naraExisting, 8, 0);
    const cOldFall = copyExistingCell(imgs.naraExisting, 1, 1);
    const cTurn    = copyExistingCell(imgs.naraExisting, 6, 1);
    const cWall    = copyExistingCell(imgs.naraExisting, 7, 1);
    const cCrouch0 = copyExistingCell(imgs.naraExisting, 8, 1);
    const cCrouch1 = copyExistingCell(imgs.naraExisting, 0, 2);
    const cHurt    = copyExistingCell(imgs.naraExisting, 1, 2);
    const cRecover = copyExistingCell(imgs.naraExisting, 2, 2);
    const cInteract= copyExistingCell(imgs.naraExisting, 3, 2);
    const cTalk0   = copyExistingCell(imgs.naraExisting, 4, 2);
    const cTalk1   = copyExistingCell(imgs.naraExisting, 5, 2);
    const cLookup  = copyExistingCell(imgs.naraExisting, 6, 2);
    const cVict0   = copyExistingCell(imgs.naraExisting, 7, 2);
    const cVict1   = copyExistingCell(imgs.naraExisting, 8, 2);

    // Build TRUE 6-FRAME CONTRALATERAL WALK CYCLE (ZERO STUCK ARMS!)
    const walk_0 = cOldWalk;                                                      // Contact A (far arm fwd, near arm back)
    const walk_1 = shiftCell(cOldWalk, 0, 1);                                     // Cushion/Down A (+1px weight)
    const walk_2 = cOldPass;                                                      // Passing A (arms passing torso)
    const walk_3 = buildContralateralOppositeFrame(cOldWalk, 'walk', 0, 'peak');  // Contact B (NEAR arm clearly FORWARD!)
    const walk_4 = buildContralateralOppositeFrame(cOldWalk, 'walk', 1, 'mid');   // Cushion/Down B (mid-swing back!)
    const walk_5 = shiftCell(cOldPass, 0, -1);                                    // Passing B (lift into loop)

    // Build TRUE 6-FRAME DYNAMIC CONTRALATERAL RUN CYCLE (ZERO STUCK ARMS!)
    const run_0 = cOldRunA;                                                       // Drive A (far arm fwd, near arm back)
    const run_1 = shiftCell(cOldRunB, 0, -1);                                     // Airborne Flight A (-1px lift)
    const run_2 = shiftCell(cOldPass, 1, 1);                                      // Touchdown A (+1px cushion)
    const run_3 = buildContralateralOppositeFrame(cOldRunA, 'run', 0, 'peak');    // Drive B (NEAR elbow pumping FORWARD!)
    const run_4 = buildContralateralOppositeFrame(cOldRunB, 'run', -1, 'mid');    // Airborne Flight B (-1px lift, opposite!)
    const run_5 = shiftCell(cOldPass, 1, 0);                                      // Touchdown B (transition into Drive A)

    // Build UPGRADED DYNAMIC ACTIONS from our fresh Nara action sheet!
    const jump_launch = makeCell64FromExtracted(newActs[0], naraScaleAct, -2, 0, true);
    const ascend      = makeCell64FromExtracted(newActs[1], naraScaleAct * 0.96, -3, 0, true);
    const fall_0      = cOldFall;
    const fall_1      = makeCell64FromExtracted(newActs[2], naraScaleAct * 0.96, -2, 0, true);
    const land        = makeCell64FromExtracted(newActs[4], naraScaleAct * 0.96, 0, 0, true);
    const dash_0      = makeCell64FromExtracted(newActs[5], naraScaleAct * 0.96, -1, 1, true);
    const dash_1      = makeCell64FromExtracted(newActs[6], naraScaleAct * 0.96, -1, 1, true);
    const brake       = makeCell64FromExtracted(newActs[7], naraScaleAct * 0.96, 0, 0, true);

    // Master 9x4 = 36-cell sheet (576 x 256)
    const frameEntries = [
      // Row 0: Idle (0..3) + Walk 6-frame (4..8)
      ['idle_0', cIdle0, 0, 0],
      ['idle_1', cIdle1, 0, 0],
      ['idle_2', cIdle2, 0, 0],
      ['idle_3', cIdle3, 0, 0],
      ['walk_0', walk_0, 0, 0],
      ['walk_1', walk_1, 0, 0],
      ['walk_2', walk_2, 0, 0],
      ['walk_3', walk_3, 0, 0],
      ['walk_4', walk_4, 0, 0],
      // Row 1: walk_5 + Run 6-frame (run_0..run_5) + jump_start + jump_launch
      ['walk_5', walk_5, 0, 0],
      ['run_0',  run_0,  0.06, 0.04],
      ['run_1',  run_1,  0.08, 0.05],
      ['run_2',  run_2,  0.04, 0.03],
      ['run_3',  run_3,  0.06, 0.04],
      ['run_4',  run_4,  0.08, 0.05],
      ['run_5',  run_5,  0.04, 0.03],
      ['jump_start',  cJumpSt, 0, 0],
      ['jump_launch', jump_launch, 0, 0],
      // Row 2: ascend, fall_0, fall_1, land, dash_0, dash_1, brake, turn, wall
      ['ascend', ascend, 0, 0],
      ['fall_0', fall_0, 0, 0],
      ['fall_1', fall_1, 0, 0],
      ['land',   land,   0, 0],
      ['dash_0', dash_0, 0.14, 0.07],
      ['dash_1', dash_1, 0.14, 0.07],
      ['brake',  brake,  -0.09, -0.05],
      ['turn',   cTurn,  0, 0],
      ['wall',   cWall,  0, 0],
      // Row 3: crouch_0, crouch_1, hurt, recover, interact, talk_0, talk_1, lookup, victory_0 (+ victory_1 reuses jump_launch/cVict1)
      ['crouch_0', cCrouch0, 0.08, 0.04],
      ['crouch_1', cCrouch1, 0.08, 0.04],
      ['hurt',     cHurt,   -0.16, -0.08],
      ['recover',  cRecover, 0, 0],
      ['interact', cInteract, 0, 0],
      ['talk_0',   cTalk0,   0, 0],
      ['talk_1',   cTalk1,   0, 0],
      ['lookup',   cLookup, -0.10, -0.05],
      ['victory_1', cVict1,  0, 0],
    ];

    const COLS = 9, ROWS = 4;
    const naraSheet = document.createElement('canvas');
    naraSheet.width = COLS * CELL;
    naraSheet.height = ROWS * CELL;
    const nctx = naraSheet.getContext('2d');
    nctx.imageSmoothingEnabled = false;

    const framesMeta = {};
    frameEntries.forEach(([name, cv, rH, rB], idx) => {
      const col = idx % COLS, row = Math.floor(idx / COLS);
      nctx.drawImage(cv, col * CELL, row * CELL);
      framesMeta[name] = {
        index: idx,
        x: col * CELL,
        y: row * CELL,
        w: CELL,
        h: CELL,
        anchors: computeFrameAnchors(cv, rH, rB),
      };
    });
    // Alias legacy 'fall' and 'victory_0' for 100% backward compatibility
    framesMeta['fall'] = framesMeta['fall_0'];
    framesMeta['victory_0'] = framesMeta['idle_1'];

    const newAtlas = {
      version: '3.0',
      cellWidth: CELL,
      cellHeight: CELL,
      root: { x: ROOT_X, y: FOOT_Y },
      drawScale: 0.85,
      standingHeightPx: 46,
      sheetCols: COLS,
      sheetRows: ROWS,
      animations: {
        idle:     { frames: ['idle_0','idle_0','idle_1','idle_1','idle_2','idle_3','idle_0','idle_0'], fps: 4.5, loop: true },
        walk:     { frames: ['walk_0','walk_1','walk_2','walk_3','walk_4','walk_5'], fps: 9.5, loop: true },
        run:      { frames: ['run_0','run_1','run_2','run_3','run_4','run_5'], fps: 13.0, loop: true },
        brake:    { frames: ['brake'], fps: 10, loop: false },
        turn:     { frames: ['turn'], fps: 12, loop: false },
        jump:     { frames: ['jump_start','jump_launch','ascend'], fps: 14, loop: false },
        ascend:   { frames: ['ascend'], fps: 8, loop: true },
        djump:    { frames: ['jump_launch','ascend','fall_0'], fps: 12, loop: false },
        fall:     { frames: ['fall_0','fall_1'], fps: 7.5, loop: true },
        land:     { frames: ['land'], fps: 12, loop: false },
        dash:     { frames: ['dash_0','dash_1'], fps: 15, loop: true },
        wall:     { frames: ['wall'], fps: 6, loop: true },
        crouch:   { frames: ['crouch_0','crouch_1'], fps: 5, loop: true },
        hurt:     { frames: ['hurt'], fps: 8, loop: false },
        recover:  { frames: ['recover','idle_0'], fps: 7, loop: false },
        interact: { frames: ['interact','idle_1'], fps: 4, loop: true },
        talk:     { frames: ['talk_0','talk_1','idle_1','talk_1'], fps: 6, loop: true },
        lookup:   { frames: ['lookup'], fps: 4, loop: true },
        victory:  { frames: ['idle_1','victory_1'], fps: 5, loop: true },
      },
      accessories: OLD_ATLAS.accessories,
      objects: OLD_ATLAS.objects,
      frames: framesMeta,
    };

    // ============================================================
    // 2. BAKE RECUERDO DE TOMÁS v3 (EXACT NARA 2.35-HEAD STYLE!)
    // ============================================================
    const tv3 = imgs.tomasV3;
    const tCW = Math.floor(tv3.naturalWidth / 4);
    const tCH = Math.floor(tv3.naturalHeight / 2);
    const tCells = [];
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 4; c++) {
        tCells.push(extractMagentaCell(tv3, c * tCW, r * tCH, tCW, tCH, true));
      }
    }
    // Standing height = 49px (3px taller than Nara's 46px — EXACT older brother proportions in Nara's art style!)
    const tScale = 49 / tCells[0].bbox.h;
    const tomasSheet = document.createElement('canvas');
    tomasSheet.width = CELL * 8;
    tomasSheet.height = CELL;
    const tctx = tomasSheet.getContext('2d');
    tctx.imageSmoothingEnabled = false;
    const tomasFrameCanvases = [];
    tCells.forEach((cell, i) => {
      const c64 = makeCell64FromExtracted(cell, tScale, 0, 0, true);
      tctx.drawImage(c64, i * CELL, 0);
      tomasFrameCanvases.push(c64);
    });

    // Replace legacy assets/char/brother/idle_{east,west}_00..02.png (48x48) so old sprite NEVER shows anywhere!
    const legacyBrotherFallbacks = {};
    for (const dir of ['east', 'west']) {
      for (let f = 0; f < 3; f++) {
        const srcIdx = f === 1 ? 1 : 0;
        const c48 = document.createElement('canvas');
        c48.width = 48; c48.height = 48;
        const bc = c48.getContext('2d');
        bc.imageSmoothingEnabled = false;
        bc.save();
        if (dir === 'west') { bc.translate(48, 0); bc.scale(-1, 1); }
        bc.drawImage(tomasFrameCanvases[srcIdx], 8, 12, 48, 48, 0, 0, 48, 48);
        bc.restore();
        legacyBrotherFallbacks[\`idle_\${dir}_0\${f}.png\`] = c48.toDataURL('image/png');
      }
    }

    // 4 Nara-style matched 96x96 portraits right from Tomás v3!
    const tomasPortraits = {
      npc_tomas:            makePortrait96(tCells[0].cv, tCells[0].bbox, '#c9a45c').toDataURL('image/png'),
      npc_tomas_alegre:     makePortrait96(tCells[2].cv, tCells[2].bbox, '#e6c268').toDataURL('image/png'),
      npc_tomas_preocupado: makePortrait96(tCells[7].cv, tCells[7].bbox, '#7ec4cf').toDataURL('image/png'),
      npc_tomas_nostalgico: makePortrait96(tCells[3].cv, tCells[3].bbox, '#d9b560').toDataURL('image/png'),
    };

    // ============================================================
    // 3. QA CONTACT SHEET (2x zoomed for crystal-clear pixel audit)
    // ============================================================
    const qa = document.createElement('canvas');
    qa.width = 960; qa.height = 680;
    const qc = qa.getContext('2d');
    qc.imageSmoothingEnabled = false;
    qc.fillStyle = '#141924'; qc.fillRect(0, 0, qa.width, qa.height);
    qc.fillStyle = '#f2e6cf'; qc.font = 'bold 13px monospace';
    qc.fillText('QA v3: NARA 6-FRAME CONTRALATERAL WALK + 6-FRAME RUN + ACTIONS + TOMAS v3 (EXACT NARA STYLE)', 14, 22);

    function drawStripRow(y, title, list, scaleDraw = 1.5) {
      qc.fillStyle = '#1f283a'; qc.fillRect(14, y, 932, Math.round(64 * scaleDraw + 28));
      qc.fillStyle = '#e6c268'; qc.font = 'bold 11px monospace'; qc.fillText(title, 22, y + 16);
      list.forEach(([lbl, cv], i) => {
        const dx = 22 + i * Math.round(64 * scaleDraw + 14);
        const dy = y + 22;
        qc.fillStyle = '#121722'; qc.fillRect(dx, dy, Math.round(64 * scaleDraw), Math.round(64 * scaleDraw));
        // Ground line at FOOT_Y
        qc.fillStyle = 'rgba(110,200,220,0.4)';
        qc.fillRect(dx, dy + Math.round(FOOT_Y * scaleDraw), Math.round(64 * scaleDraw), 1);
        qc.drawImage(cv, dx, dy, Math.round(64 * scaleDraw), Math.round(64 * scaleDraw));
        qc.fillStyle = '#cfd8e8'; qc.font = '9px monospace';
        qc.fillText(lbl, dx + 4, dy + Math.round(64 * scaleDraw) - 4);
      });
    }

    drawStripRow(34,  'NARA 6-FRAME WALK (0..2 = FAR ARM FWD | 3..5 = NEAR ARM SWINGING FORWARD — ZERO STUCK ARM!)', [
      ['WALK_0', walk_0], ['WALK_1', walk_1], ['WALK_2', walk_2],
      ['WALK_3', walk_3], ['WALK_4', walk_4], ['WALK_5', walk_5],
    ], 1.55);

    drawStripRow(172, 'NARA 6-FRAME RUN (0..2 = DRIVE A | 3..5 = OPPOSITE DRIVE B WITH NEAR ELBOW PUMPING FORWARD!)', [
      ['RUN_0', run_0], ['RUN_1', run_1], ['RUN_2', run_2],
      ['RUN_3', run_3], ['RUN_4', run_4], ['RUN_5', run_5],
    ], 1.55);

    drawStripRow(310, 'NARA DYNAMIC ACTIONS (JUMP_LAUNCH · ASCEND · FALL_0 · FALL_1 · LAND · DASH_0 · DASH_1 · BRAKE)', [
      ['JUMP', jump_launch], ['ASCEND', ascend], ['FALL_0', fall_0], ['FALL_1', fall_1],
      ['LAND', land], ['DASH_0', dash_0], ['DASH_1', dash_1], ['BRAKE', brake],
    ], 1.4);

    drawStripRow(440, 'SIBLING STYLE CHECK: NARA v2 REF + RECUERDO DE TOMAS v3 (8 POSES — EXACT SAME ART STYLE!)', [
      ['NARA REF', cIdle0],
      ['TOMAS_0', tomasFrameCanvases[0]], ['TOMAS_1', tomasFrameCanvases[1]], ['TALK', tomasFrameCanvases[2]],
      ['LISTEN', tomasFrameCanvases[3]], ['WALK_0', tomasFrameCanvases[4]], ['WALK_1', tomasFrameCanvases[5]],
      ['POINT', tomasFrameCanvases[6]], ['WORRY', tomasFrameCanvases[7]],
    ], 1.32);

    // Bottom row: 4 new Nara-style Tomás portraits
    const pNames = ['npc_tomas', 'npc_tomas_alegre', 'npc_tomas_preocupado', 'npc_tomas_nostalgico'];
    const pImgs = await Promise.all(pNames.map(k => loadImg(tomasPortraits[k])));
    pImgs.forEach((im, i) => {
      qc.drawImage(im, 22 + i * 112, 570, 96, 96);
    });

    window.__RES__ = {
      naraSheet: naraSheet.toDataURL('image/png'),
      atlas: newAtlas,
      tomasSheet: tomasSheet.toDataURL('image/png'),
      tomasPortraits,
      legacyBrotherFallbacks,
      qaSheet: qa.toDataURL('image/png'),
      report: {
        naraSheetSize: [naraSheet.width, naraSheet.height],
        naraFrameCount: frameEntries.length,
        tomasSheetSize: [tomasSheet.width, tomasSheet.height],
        tomasStandingH: 49,
        naraStandingH: 46,
      },
    };
    window.__DONE__ = true;
  } catch (e) {
    window.__ERR__ = String(e && e.stack ? e.stack : e);
  }
})();
</script></body></html>`;

run().catch(e => { console.error(e); process.exit(1); });
