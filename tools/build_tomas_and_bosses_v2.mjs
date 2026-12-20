#!/usr/bin/env node
/* ============================================================
   EMO-SHIFT TRAVEL — Baker v2 para Recuerdo de Tomás y 4 Bosses
   ------------------------------------------------------------
   Extrae con chroma-key + flood-fill + despill limpio en Chrome
   headless (nearest-neighbor, cero suavizado):
     • assets/char/npcs_v2/tomas.png (512x64 · 8 poses 64x64)
     • assets/portraits/npc_tomas*.png (4 expresiones 96x96)
     • assets/bosses_v2/{menor,guardian,espejo,final}_sheet.png
       (768x128 · 6 estados 128x128 con escala y pivote uniformes)
     • assets/portraits/boss_{menor,guardian,espejo,final}.png (96x96)
     • docs/character_boss_rework/screenshots/qa_tomas_and_4bosses_sheet.png
   ============================================================ */
import fs from 'fs';
import path from 'path';
import http from 'http';
import { spawn } from 'child_process';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const ARTIFACTS = 'C:\\Users\\jeiro\\.gemini\\antigravity\\brain\\3ecd71fa-1ac4-4d61-85f5-10c2ff89d2b2';

const SOURCES = {
  tomasSheet:     path.join(ARTIFACTS, 'tomas_recuerdo_spritesheet_final_1797768996217.jpg'),
  tomasPortraits: path.join(ARTIFACTS, 'recuerdo_tomas_expressions_1797769065812.jpg'),
  bossMenor:      path.join(ARTIFACTS, 'eco_menor_boss_sheet_1797769067552.jpg'),
  bossGuardian:   path.join(ARTIFACTS, 'guardian_del_silencio_sheet_1797769066058.jpg'),
  bossEspejo:     path.join(ARTIFACTS, 'espejo_roto_spritesheet_v2_1797769103591.jpg'),
  bossFinal:      path.join(ARTIFACTS, 'la_voz_original_boss_sheet_1797769071421.jpg'),
  naraRef:        path.join(ROOT, 'assets', 'char', 'nara_v2', 'nara_master_sheet.png'),
};

for (const [k, p] of Object.entries(SOURCES)) {
  if (!fs.existsSync(p)) {
    console.error(`MISSING SOURCE [${k}]: ${p}`);
    process.exit(1);
  }
}

function findChrome() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ];
  for (const c of candidates) if (fs.existsSync(c)) return c;
  throw new Error('Chrome/Edge not found');
}

function saveDataUrl(outPath, dataUrl) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const base64 = dataUrl.replace(/^data:image\/png;base64,/, '');
  fs.writeFileSync(outPath, Buffer.from(base64, 'base64'));
}

async function run() {
  // Mini HTTP server exposing our source images + baker HTML
  const server = http.createServer((req, res) => {
    const urlPath = (req.url || '/').split('?')[0];
    if (urlPath === '/baker.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(BAKER_HTML);
      return;
    }
    if (urlPath.startsWith('/src/')) {
      const key = urlPath.slice(5);
      const fp = SOURCES[key];
      if (!fp || !fs.existsSync(fp)) {
        res.writeHead(404); res.end('Not found'); return;
      }
      const ext = path.extname(fp).toLowerCase();
      res.writeHead(200, { 'Content-Type': ext === '.png' ? 'image/png' : 'image/jpeg' });
      fs.createReadStream(fp).pipe(res);
      return;
    }
    res.writeHead(404); res.end('Not found');
  });

  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const cdpPort = 9222 + Math.floor(Math.random() * 500);
  const userDataDir = path.join(ARTIFACTS, 'scratch', 'chrome_baker_v2_' + Date.now());
  fs.mkdirSync(userDataDir, { recursive: true });

  const chromePath = findChrome();
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    `--remote-debugging-port=${cdpPort}`,
    `--user-data-dir=${userDataDir}`,
    'about:blank',
  ], { stdio: 'ignore' });

  try {
    let wsUrl = null;
    for (let i = 0; i < 60; i++) {
      await new Promise(r => setTimeout(r, 150));
      try {
        const resp = await fetch(`http://127.0.0.1:${cdpPort}/json`);
        const pages = await resp.json();
        const page = pages.find(p => p.type === 'page');
        if (page && page.webSocketDebuggerUrl) { wsUrl = page.webSocketDebuggerUrl; break; }
      } catch {}
    }
    if (!wsUrl) throw new Error('CDP failed to connect');

    const ws = new WebSocket(wsUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    let msgId = 0;
    const pending = new Map();
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    };
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++msgId;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Page.navigate', { url: `http://127.0.0.1:${port}/baker.html` });

    // Wait for window.__BAKER_RESULT__
    let result = null;
    for (let i = 0; i < 200; i++) {
      await new Promise(r => setTimeout(r, 150));
      const ev = await send('Runtime.evaluate', {
        expression: 'window.__BAKER_ERROR__ ? ("ERR:" + window.__BAKER_ERROR__) : (window.__BAKER_DONE__ ? "DONE" : "WAIT")',
        returnByValue: true,
      });
      const val = ev.result && ev.result.value;
      if (val === 'DONE') {
        const dataEv = await send('Runtime.evaluate', {
          expression: 'JSON.stringify(window.__BAKER_RESULT__)',
          returnByValue: true,
        });
        result = JSON.parse(dataEv.result.value);
        break;
      }
      if (val && val.startsWith('ERR:')) throw new Error(val);
    }
    if (!result) throw new Error('Baker timed out');

    // Write outputs
    saveDataUrl(path.join(ROOT, 'assets', 'char', 'npcs_v2', 'tomas.png'), result.tomasSheet);
    for (const [name, url] of Object.entries(result.tomasPortraits)) {
      saveDataUrl(path.join(ROOT, 'assets', 'portraits', `${name}.png`), url);
    }
    for (const [bossId, url] of Object.entries(result.bossSheets)) {
      saveDataUrl(path.join(ROOT, 'assets', 'bosses_v2', `${bossId}_sheet.png`), url);
    }
    for (const [bossId, url] of Object.entries(result.bossPortraits)) {
      saveDataUrl(path.join(ROOT, 'assets', 'portraits', `boss_${bossId}.png`), url);
    }
    saveDataUrl(
      path.join(ROOT, 'docs', 'character_boss_rework', 'screenshots', 'qa_tomas_and_4bosses_sheet.png'),
      result.contactSheet
    );

    console.log('BAKE_SUCCESS:', JSON.stringify(result.report, null, 2));
    ws.close();
  } finally {
    chrome.kill();
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }
}

const BAKER_HTML = `<!doctype html>
<html><head><meta charset="utf-8"><title>Emo-Shift Baker v2</title></head>
<body><script>
async function loadImg(src) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => res(img);
    img.onerror = () => rej(new Error('Failed to load ' + src));
    img.src = src;
  });
}

// Flood-fill chroma key from borders + magenta fringe cleanup
function extractCellClean(img, sx, sy, sw, sh, mode = 'magenta') {
  const cv = document.createElement('canvas');
  cv.width = sw; cv.height = sh;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
  const id = ctx.getImageData(0, 0, sw, sh);
  const d = id.data;
  const n = sw * sh;
  const bg = new Uint8Array(n);

  function isKey(r, g, b) {
    if (mode === 'magenta') {
      // Pure/near magenta #FF00FF with JPEG tolerance
      return (r > 155 && b > 145 && g < 125 && (r - g) > 55 && (b - g) > 50);
    } else {
      // Dark navy #101822 for portrait sheet
      return (r < 42 && g < 48 && b < 62 && Math.abs(r - 16) < 26 && Math.abs(g - 24) < 26 && Math.abs(b - 34) < 28);
    }
  }

  // BFS flood fill from all 4 cell borders
  const q = new Int32Array(n);
  let head = 0, tail = 0;
  function trySeed(x, y) {
    const idx = y * sw + x;
    if (bg[idx]) return;
    const p = idx * 4;
    if (isKey(d[p], d[p+1], d[p+2])) {
      bg[idx] = 1;
      q[tail++] = idx;
    }
  }
  for (let x = 0; x < sw; x++) { trySeed(x, 0); trySeed(x, sh - 1); }
  for (let y = 0; y < sh; y++) { trySeed(0, y); trySeed(sw - 1, y); }

  // Also seed interior magenta holes (e.g. between legs / arms / halo rings)
  if (mode === 'magenta') {
    for (let y = 1; y < sh - 1; y++) {
      for (let x = 1; x < sw - 1; x++) {
        const idx = y * sw + x;
        if (bg[idx]) continue;
        const p = idx * 4;
        const r = d[p], g = d[p+1], b = d[p+2];
        // Strict bright magenta hole inside silhouette
        if (r > 205 && b > 200 && g < 75 && (r - g) > 135 && (b - g) > 130) {
          bg[idx] = 1;
          q[tail++] = idx;
        }
      }
    }
  }

  while (head < tail) {
    const cur = q[head++];
    const cx = cur % sw, cy = (cur - cx) / sw;
    const dirs = [cx > 0 ? cur - 1 : -1, cx + 1 < sw ? cur + 1 : -1, cy > 0 ? cur - sw : -1, cy + 1 < sh ? cur + sw : -1];
    for (let k = 0; k < 4; k++) {
      const ni = dirs[k];
      if (ni < 0 || bg[ni]) continue;
      const p = ni * 4;
      if (isKey(d[p], d[p+1], d[p+2])) {
        bg[ni] = 1;
        q[tail++] = ni;
      }
    }
  }

  for (let i = 0; i < n; i++) {
    if (bg[i]) d[i * 4 + 3] = 0;
  }

  // 2-pass magenta fringe cleanup on pixels bordering transparent bg
  if (mode === 'magenta') {
    for (let pass = 0; pass < 2; pass++) {
      const toClear = [];
      const toDarken = [];
      for (let y = 0; y < sh; y++) {
        for (let x = 0; x < sw; x++) {
          const idx = y * sw + x;
          const p = idx * 4;
          if (d[p + 3] === 0) continue;
          // Check if touches transparent pixel
          let touchesBg = false;
          if (x > 0 && d[(idx - 1)*4 + 3] === 0) touchesBg = true;
          else if (x + 1 < sw && d[(idx + 1)*4 + 3] === 0) touchesBg = true;
          else if (y > 0 && d[(idx - sw)*4 + 3] === 0) touchesBg = true;
          else if (y + 1 < sh && d[(idx + sw)*4 + 3] === 0) touchesBg = true;
          if (!touchesBg) continue;

          const r = d[p], g = d[p+1], b = d[p+2];
          // Residual pinkish-magenta JPEG bleed
          const magExcess = Math.min(r, b) - g;
          if (magExcess > 38 && r > 110 && b > 110) {
            toClear.push(idx);
          } else if (magExcess > 16 && r > 65 && b > 65 && (r + g + b) < 360) {
            // Convert subtle dark-magenta border fringe to clean pixel-art outline #141824
            toDarken.push(idx);
          }
        }
      }
      for (const idx of toClear) d[idx*4 + 3] = 0;
      for (const idx of toDarken) {
        d[idx*4] = 20; d[idx*4+1] = 24; d[idx*4+2] = 36; d[idx*4+3] = 255;
      }
    }
  }

  ctx.putImageData(id, 0, 0);
  // Compute tight bounding box ignoring stray 1px noise
  let minX = sw, minY = sh, maxX = -1, maxY = -1;
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      if (d[(y * sw + x) * 4 + 3] > 128) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  return { cv, bbox: { minX, minY, maxX, maxY, w: maxX - minX + 1, h: maxY - minY + 1 } };
}

// Downsample crisp with nearest/majority alpha threshold so pixel art stays sharp & clean
function blitCrispToCell(dstCtx, srcCv, bbox, dx, dy, dw, dh) {
  const tmp = document.createElement('canvas');
  tmp.width = Math.max(1, Math.round(dw));
  tmp.height = Math.max(1, Math.round(dh));
  const tc = tmp.getContext('2d', { willReadFrequently: true });
  tc.imageSmoothingEnabled = false;
  tc.drawImage(srcCv, bbox.minX, bbox.minY, bbox.w, bbox.h, 0, 0, tmp.width, tmp.height);

  // Harden alpha to 0 or 255 + clean any magenta leak
  const id = tc.getImageData(0, 0, tmp.width, tmp.height);
  const d = id.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i+3] < 140) { d[i+3] = 0; continue; }
    d[i+3] = 255;
    // Strip any accidental pink pixel
    const r = d[i], g = d[i+1], b = d[i+2];
    if (r > 190 && b > 190 && g < 80) d[i+3] = 0;
  }
  tc.putImageData(id, 0, 0);
  dstCtx.imageSmoothingEnabled = false;
  dstCtx.drawImage(tmp, Math.round(dx), Math.round(dy));
}

function makePortraitFrame(srcCv, crop, accentColor) {
  const S = 96;
  const cv = document.createElement('canvas');
  cv.width = S; cv.height = S;
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  // Deep atmospheric backdrop matching unified Nara portraits
  ctx.fillStyle = '#141a26';
  ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = '#1b2436';
  ctx.fillRect(4, 4, S - 8, S - 8);
  // Subtle pixel lighting band at top
  ctx.fillStyle = '#243046';
  ctx.fillRect(4, 4, S - 8, 22);
  // 2 subtle pixel motes
  ctx.fillStyle = accentColor;
  ctx.fillRect(10, 12, 2, 2);
  ctx.fillRect(82, 18, 2, 2);

  // Draw subject cropped nicely inside inner 88x88
  const pad = 4;
  const inner = S - pad * 2;
  ctx.save();
  ctx.beginPath();
  ctx.rect(pad, pad, inner, inner);
  ctx.clip();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(srcCv, crop.x, crop.y, crop.w, crop.h, pad, pad, inner, inner);
  ctx.restore();

  // Double-bezel pixel frame (#10141e outer + accent gold/theme trim)
  ctx.fillStyle = '#0e131c';
  ctx.fillRect(0, 0, S, 3);
  ctx.fillRect(0, S - 3, S, 3);
  ctx.fillRect(0, 0, 3, S);
  ctx.fillRect(S - 3, 0, 3, S);

  ctx.fillStyle = accentColor;
  ctx.fillRect(3, 3, S - 6, 2);
  ctx.fillRect(3, S - 5, S - 6, 2);
  ctx.fillRect(3, 3, 2, S - 6);
  ctx.fillRect(S - 5, 3, 2, S - 6);

  // Corner studs
  ctx.fillStyle = '#f5e8c8';
  ctx.fillRect(3, 3, 2, 2);
  ctx.fillRect(S - 5, 3, 2, 2);
  ctx.fillRect(3, S - 5, 2, 2);
  ctx.fillRect(S - 5, S - 5, 2, 2);

  return cv;
}

(async () => {
  try {
    const imgs = {
      tomasSheet:     await loadImg('/src/tomasSheet'),
      tomasPortraits: await loadImg('/src/tomasPortraits'),
      bossMenor:      await loadImg('/src/bossMenor'),
      bossGuardian:   await loadImg('/src/bossGuardian'),
      bossEspejo:     await loadImg('/src/bossEspejo'),
      bossFinal:      await loadImg('/src/bossFinal'),
      naraRef:        await loadImg('/src/naraRef'),
    };

    const report = {};

    // ============================================================
    // 1. RECUERDO DE TOMÁS — 8-FRAME 64x64 SPRITESHEET (512x64)
    // ============================================================
    const tsImg = imgs.tomasSheet;
    const tCols = 4, tRows = 2;
    const tCellW = Math.floor(tsImg.naturalWidth / tCols);
    const tCellH = Math.floor(tsImg.naturalHeight / tRows);
    const tomasCells = [];
    for (let r = 0; r < tRows; r++) {
      for (let c = 0; c < tCols; c++) {
        tomasCells.push(extractCellClean(tsImg, c * tCellW, r * tCellH, tCellW, tCellH, 'magenta'));
      }
    }
    // Reference standing height = 50px (Nara v2 = 46px; Tomás is older brother!)
    // Root anchor = (32, 58) inside each 64x64 cell
    const tomasRefH = tomasCells[0].bbox.h;
    const tomasScale = 50 / tomasRefH;
    const tomasOut = document.createElement('canvas');
    tomasOut.width = 64 * 8;
    tomasOut.height = 64;
    const tomasCtx = tomasOut.getContext('2d');
    tomasCells.forEach((cell, i) => {
      const dw = Math.min(58, Math.max(16, Math.round(cell.bbox.w * tomasScale)));
      const dh = Math.min(54, Math.max(20, Math.round(cell.bbox.h * tomasScale)));
      const dx = i * 64 + Math.round(32 - dw / 2);
      const dy = Math.round(58 - dh);
      blitCrispToCell(tomasCtx, cell.cv, cell.bbox, dx, dy, dw, dh);
    });
    report.tomasSheet = { width: tomasOut.width, height: tomasOut.height, frames: 8, refHeightPx: 50, root: [32, 58] };

    // ============================================================
    // 2. RECUERDO DE TOMÁS — 4 EXPRESSION PORTRAITS (96x96)
    // ============================================================
    const tpImg = imgs.tomasPortraits;
    const tpW = Math.floor(tpImg.naturalWidth / 4);
    const tpH = tpImg.naturalHeight;
    const tomasExpNames = ['npc_tomas', 'npc_tomas_alegre', 'npc_tomas_preocupado', 'npc_tomas_nostalgico'];
    const tomasPortraits = {};
    const tomasPortCanvases = [];
    for (let i = 0; i < 4; i++) {
      const cell = extractCellClean(tpImg, i * tpW, 0, tpW, tpH, 'dark');
      const b = cell.bbox;
      // Square crop centered on head/shoulders
      const side = Math.max(b.w, b.h) * 1.02;
      const cx = b.minX + b.w / 2;
      const cy = b.minY + b.h * 0.48;
      const pCv = makePortraitFrame(cell.cv, {
        x: Math.round(cx - side / 2),
        y: Math.round(cy - side / 2),
        w: Math.round(side),
        h: Math.round(side),
      }, '#c9a45c');
      tomasPortraits[tomasExpNames[i]] = pCv.toDataURL('image/png');
      tomasPortCanvases.push(pCv);
    }
    report.tomasPortraits = tomasExpNames;

    // ============================================================
    // 3. ALL 4 BOSSES — 6-STATE 128x128 SPRITESHEETS (768x128) + PORTRAITS
    // ============================================================
    const bossSpecs = [
      { id: 'menor',    img: imgs.bossMenor,    targetH: 108, anchorMode: 'center', accent: '#c9a45c', portraitZoom: 0.56, portraitY: 0.30 },
      { id: 'guardian', img: imgs.bossGuardian, targetH: 106, anchorMode: 'feet',   accent: '#d29e5a', portraitZoom: 0.54, portraitY: 0.32 },
      { id: 'espejo',   img: imgs.bossEspejo,   targetH: 112, anchorMode: 'center', accent: '#b798e6', portraitZoom: 0.62, portraitY: 0.42 },
      { id: 'final',    img: imgs.bossFinal,    targetH: 114, anchorMode: 'feet',   accent: '#e0b868', portraitZoom: 0.52, portraitY: 0.30 },
    ];

    const bossSheets = {};
    const bossPortraits = {};
    const bossCanvases = {};
    const bossPortCanvases = {};

    for (const spec of bossSpecs) {
      const bImg = spec.img;
      const bCols = 3, bRows = 2;
      const cw = Math.floor(bImg.naturalWidth / bCols);
      const ch = Math.floor(bImg.naturalHeight / bRows);
      const cells = [];
      for (let r = 0; r < bRows; r++) {
        for (let c = 0; c < bCols; c++) {
          cells.push(extractCellClean(bImg, c * cw, r * ch, cw, ch, 'magenta'));
        }
      }
      // Uniform scale anchored to Frame 0 (idle) so boss never jumps size across states!
      const refH = cells[0].bbox.h;
      const refScale = spec.targetH / refH;

      const out = document.createElement('canvas');
      out.width = 128 * 6;
      out.height = 128;
      const octx = out.getContext('2d');

      cells.forEach((cell, idx) => {
        let sc = refScale;
        if (cell.bbox.w * sc > 122) sc = 122 / cell.bbox.w;
        if (cell.bbox.h * sc > 122) sc = 122 / cell.bbox.h;
        const dw = Math.max(24, Math.round(cell.bbox.w * sc));
        const dh = Math.max(24, Math.round(cell.bbox.h * sc));
        const dx = idx * 128 + Math.round(64 - dw / 2);
        const dy = spec.anchorMode === 'feet'
          ? Math.round(122 - dh)
          : Math.round(64 - dh / 2);
        blitCrispToCell(octx, cell.cv, cell.bbox, dx, dy, dw, dh);
      });

      bossSheets[spec.id] = out.toDataURL('image/png');
      bossCanvases[spec.id] = out;

      // Crisp 96x96 close-up portrait from Frame 0
      const b0 = cells[0].bbox;
      const cropSide = Math.round(Math.max(b0.w, b0.h) * spec.portraitZoom);
      const pcx = b0.minX + b0.w * 0.50;
      const pcy = b0.minY + b0.h * spec.portraitY;
      const pCv = makePortraitFrame(cells[0].cv, {
        x: Math.round(pcx - cropSide / 2),
        y: Math.round(pcy - cropSide / 2),
        w: cropSide,
        h: cropSide,
      }, spec.accent);
      bossPortraits[spec.id] = pCv.toDataURL('image/png');
      bossPortCanvases[spec.id] = pCv;

      report['boss_' + spec.id] = {
        width: out.width, height: out.height, frames: 6,
        idleSrcBBox: [b0.w, b0.h], anchorMode: spec.anchorMode,
      };
    }

    // ============================================================
    // 4. QA VISUAL CONTACT SHEET (for direct human/agent inspection)
    // ============================================================
    const qa = document.createElement('canvas');
    qa.width = 860;
    qa.height = 840;
    const qc = qa.getContext('2d');
    qc.imageSmoothingEnabled = false;
    qc.fillStyle = '#181e2c';
    qc.fillRect(0, 0, qa.width, qa.height);

    qc.fillStyle = '#f2e6cf';
    qc.font = 'bold 14px monospace';
    qc.fillText('EMO-SHIFT TRAVEL — QA SHEET: NARA (REF) + RECUERDO DE TOMAS (8 POSES) + PORTRAITS + 4 BOSSES (6 STATES)', 14, 22);

    // Row 1: Nara ref + 8 Tomas poses (64x64 each)
    qc.fillStyle = '#232c40';
    qc.fillRect(14, 34, 832, 86);
    qc.strokeStyle = '#c9a45c';
    qc.strokeRect(14, 34, 832, 86);
    qc.drawImage(imgs.naraRef, 0, 0, 64, 64, 22, 46, 64, 64);
    qc.fillStyle = '#96cfc8'; qc.font = '10px monospace';
    qc.fillText('NARA REF', 28, 45);
    const tLabels = ['IDLE0', 'IDLE1', 'TALK', 'LISTEN', 'WALK0', 'WALK1', 'POINT', 'WORRY'];
    for (let i = 0; i < 8; i++) {
      const tx = 104 + i * 92;
      qc.drawImage(tomasOut, i * 64, 0, 64, 64, tx, 46, 64, 64);
      qc.fillStyle = '#f2d998';
      qc.fillText(tLabels[i], tx + 14, 45);
    }

    // Row 2: 4 Tomas portraits + 4 Boss portraits (96x96)
    qc.fillStyle = '#232c40';
    qc.fillRect(14, 130, 832, 120);
    const pLabels = ['TOMAS NEUT', 'TOMAS ALEGRE', 'TOMAS PREOC', 'TOMAS NOST', 'ECO MENOR', 'GUARDIAN', 'ESPEJO ROTO', 'VOZ ORIGINAL'];
    const allPorts = [...tomasPortCanvases, bossPortCanvases.menor, bossPortCanvases.guardian, bossPortCanvases.espejo, bossPortCanvases.final];
    allPorts.forEach((pc, idx) => {
      const px = 22 + idx * 102;
      qc.drawImage(pc, px, 148, 92, 92);
      qc.fillStyle = '#e8dec6';
      qc.fillText(pLabels[idx], px + 4, 144);
    });

    // Rows 3-6: 4 Bosses x 6 states
    const bNames = [
      ['menor', 'L3 ECO MENOR'],
      ['guardian', 'L6 GUARDIAN'],
      ['espejo', 'L9 ESPEJO ROTO'],
      ['final', 'L12 VOZ ORIGINAL'],
    ];
    const stLabels = ['IDLE', 'PREPARE', 'ATTACK', 'HURT', 'RECOVER', 'DEFEAT'];
    bNames.forEach(([id, label], row) => {
      const ry = 262 + row * 142;
      qc.fillStyle = '#232c40';
      qc.fillRect(14, ry, 832, 134);
      qc.fillStyle = '#f2d998';
      qc.font = 'bold 11px monospace';
      qc.fillText(label, 22, ry + 16);
      for (let f = 0; f < 6; f++) {
        const fx = 136 + f * 116;
        qc.fillStyle = '#141926';
        qc.fillRect(fx, ry + 14, 110, 110);
        qc.drawImage(bossCanvases[id], f * 128, 0, 128, 128, fx, ry + 14, 110, 110);
        qc.fillStyle = '#aeb9cc';
        qc.font = '9px monospace';
        qc.fillText(stLabels[f], fx + 4, ry + 122);
      }
    });

    window.__BAKER_RESULT__ = {
      tomasSheet: tomasOut.toDataURL('image/png'),
      tomasPortraits,
      bossSheets,
      bossPortraits,
      contactSheet: qa.toDataURL('image/png'),
      report,
    };
    window.__BAKER_DONE__ = true;
  } catch (e) {
    window.__BAKER_ERROR__ = String(e && e.stack ? e.stack : e);
  }
})();
</script></body></html>`;

run().catch(err => {
  console.error(err);
  process.exit(1);
});
