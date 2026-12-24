#!/usr/bin/env node
/* ============================================================
   EMO-SHIFT TRAVEL — BAKE UNIFIED PIXEL-ART & COMMERCIAL LOGOS
   ------------------------------------------------------------
   1. Chroma-key limpio (BFS + deshalo magenta) del emblema 1:1
      -> assets/ui/logo.png (640x640 transparente, listo para menú)
      -> assets/logos/logo-emblema-transparente.png (1024x1024)
      -> assets/logos/logo-512.png (512x512)
      -> assets/logos/logo-256.png (256x256)
   2. Exportación comercial lista para itch.io / web / tiendas:
      -> assets/logos/logo-comercial-banner.png (16:9 HD)
      -> assets/logos/logo-comercial-itchio-cover.png (630x500 exacto itch.io)
      -> assets/logos/logo-landscape.png (16:9 HD)
   ============================================================ */
import fs from 'fs';
import path from 'path';
import http from 'http';
import { spawn } from 'child_process';

const ROOT = process.cwd();
const BRAIN = 'C:\\Users\\jeiro\\.gemini\\antigravity\\brain\\3ecd71fa-1ac4-4d61-85f5-10c2ff89d2b2';
const SRC_EMBLEM = path.join(BRAIN, 'emo_shift_travel_logo_v2_1798093327998.jpg');
const SRC_BANNER = path.join(BRAIN, 'emo_shift_travel_store_banner_16x9_v2_1798093313254.jpg');

function findChrome() {
  for (const c of [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ]) if (fs.existsSync(c)) return c;
  throw new Error('Chrome not found');
}

function saveDataUrl(fp, dataUrl) {
  fs.mkdirSync(path.dirname(fp), { recursive: true });
  fs.writeFileSync(fp, Buffer.from(dataUrl.replace(/^data:image\/png;base64,/, ''), 'base64'));
}

const HTML = `<!doctype html><html><body><script>
function loadImg(u) {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = u; });
}

function keyMagentaBFS(img) {
  const W = img.width, H = img.height;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  const id = ctx.getImageData(0, 0, W, H);
  const d = id.data;
  const vis = new Uint8Array(W * H);
  const bg = new Uint8Array(W * H);
  const isMag = (r, g, b) => (r > 150 && b > 150 && g < 125 && (r + b) - 2 * g > 130);
  const q = new Int32Array(W * H);
  let head = 0, tail = 0;
  function push(x, y) {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const idx = y * W + x;
    if (vis[idx]) return;
    const o = idx * 4;
    if (!isMag(d[o], d[o + 1], d[o + 2])) return;
    vis[idx] = 1; bg[idx] = 1; q[tail++] = idx;
  }
  for (let x = 0; x < W; x++) { push(x, 0); push(x, H - 1); }
  for (let y = 0; y < H; y++) { push(0, y); push(W - 1, y); }
  while (head < tail) {
    const idx = q[head++];
    const x = idx % W, y = (idx / W) | 0;
    push(x - 1, y); push(x + 1, y); push(x, y - 1); push(x, y + 1);
  }
  for (let i = 0; i < W * H; i++) if (bg[i]) d[i * 4 + 3] = 0;

  // 2-pass magenta fringe cleanup along outer edge
  for (let pass = 0; pass < 2; pass++) {
    const erase = [];
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const idx = y * W + x, o = idx * 4;
        if (d[o + 3] === 0) continue;
        const adjBg = d[(idx - 1) * 4 + 3] === 0 || d[(idx + 1) * 4 + 3] === 0 ||
                      d[(idx - W) * 4 + 3] === 0 || d[(idx + W) * 4 + 3] === 0;
        if (!adjBg) continue;
        const r = d[o], g = d[o + 1], b = d[o + 2];
        const mag = (r + b) * 0.5 - g;
        if (mag > 42 && r > 90 && b > 90) erase.push(idx);
        else if (mag > 18 && b > g + 14) { d[o] = 20; d[o + 1] = 24; d[o + 2] = 36; }
      }
    }
    for (const idx of erase) d[idx * 4 + 3] = 0;
  }
  ctx.putImageData(id, 0, 0);

  // Tight crop with 12px padding into square
  let minX = W, minY = H, maxX = 0, maxY = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (d[(y * W + x) * 4 + 3] > 128) {
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
    }
  }
  const bw = maxX - minX + 1, bh = maxY - minY + 1;
  const side = Math.max(bw, bh) + 24;
  const sq = document.createElement('canvas');
  sq.width = side; sq.height = side;
  const sc = sq.getContext('2d');
  sc.imageSmoothingEnabled = false;
  sc.drawImage(cv, minX, minY, bw, bh, Math.round((side - bw) / 2), Math.round((side - bh) / 2), bw, bh);
  return sq;
}

function resizeCanvas(src, w, h, cover = false) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  if (!cover) {
    ctx.drawImage(src, 0, 0, src.width, src.height, 0, 0, w, h);
  } else {
    const scale = Math.max(w / src.width, h / src.height);
    const sw = w / scale, sh = h / scale;
    const sx = (src.width - sw) / 2, sy = (src.height - sh) / 2;
    ctx.drawImage(src, sx, sy, sw, sh, 0, 0, w, h);
  }
  return c;
}

(async () => {
  const [emImg, bnImg] = await Promise.all([loadImg('/src/emblem'), loadImg('/src/banner')]);
  const sq = keyMagentaBFS(emImg);

  const bnFull = document.createElement('canvas');
  bnFull.width = bnImg.width; bnFull.height = bnImg.height;
  bnFull.getContext('2d').drawImage(bnImg, 0, 0);

  window.__OUT__ = {
    uiLogo:      resizeCanvas(sq, 640, 640).toDataURL('image/png'),
    emblem1024:  resizeCanvas(sq, 1024, 1024).toDataURL('image/png'),
    logo512:     resizeCanvas(sq, 512, 512).toDataURL('image/png'),
    logo256:     resizeCanvas(sq, 256, 256).toDataURL('image/png'),
    bannerFull:  bnFull.toDataURL('image/png'),
    itchCover:   resizeCanvas(bnFull, 630, 500, true).toDataURL('image/png'),
  };
  window.__DONE__ = true;
})();
</script></body></html>`;

async function run() {
  const server = http.createServer((req, res) => {
    if (req.url === '/') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(HTML); return; }
    if (req.url === '/src/emblem') { res.writeHead(200, { 'Content-Type': 'image/jpeg' }); fs.createReadStream(SRC_EMBLEM).pipe(res); return; }
    if (req.url === '/src/banner') { res.writeHead(200, { 'Content-Type': 'image/jpeg' }); fs.createReadStream(SRC_BANNER).pipe(res); return; }
    res.writeHead(404); res.end('404');
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const cdpPort = 9810 + Math.floor(Math.random() * 60);
  const userDataDir = path.join(BRAIN, 'scratch', 'chrome_bake_logos_' + Date.now());
  fs.mkdirSync(userDataDir, { recursive: true });

  const chrome = spawn(findChrome(), [
    '--headless=new', '--disable-gpu', '--no-sandbox',
    `--remote-debugging-port=${cdpPort}`, `--user-data-dir=${userDataDir}`, 'about:blank',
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
      const id = ++nid; pend.set(id, { res, rej });
      ws.send(JSON.stringify({ id, method, params }));
    });
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Page.navigate', { url: `http://127.0.0.1:${port}/` });
    for (let i = 0; i < 120; i++) {
      await new Promise(r => setTimeout(r, 150));
      const r = await send('Runtime.evaluate', { expression: 'window.__DONE__ === true', returnByValue: true });
      if (r.result?.value) break;
    }
    const out = JSON.parse((await send('Runtime.evaluate', { expression: 'JSON.stringify(window.__OUT__)', returnByValue: true })).result.value);

    saveDataUrl(path.join(ROOT, 'assets', 'ui', 'logo.png'), out.uiLogo);
    saveDataUrl(path.join(ROOT, 'assets', 'logos', 'logo-emblema-transparente.png'), out.emblem1024);
    saveDataUrl(path.join(ROOT, 'assets', 'logos', 'logo-512.png'), out.logo512);
    saveDataUrl(path.join(ROOT, 'assets', 'logos', 'logo-256.png'), out.logo256);
    saveDataUrl(path.join(ROOT, 'assets', 'logos', 'logo-comercial-banner.png'), out.bannerFull);
    saveDataUrl(path.join(ROOT, 'assets', 'logos', 'logo-comercial-itchio-cover.png'), out.itchCover);
    saveDataUrl(path.join(ROOT, 'assets', 'logos', 'logo-landscape.png'), out.bannerFull);

    console.log('BAKE_LOGOS_OK: 7 logo files exported cleanly');
    ws.close();
  } finally {
    chrome.kill('SIGKILL');
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }
}

run().catch(err => { console.error(err); process.exit(1); });
