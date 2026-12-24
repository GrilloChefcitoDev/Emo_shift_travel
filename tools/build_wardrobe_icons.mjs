#!/usr/bin/env node
/* ============================================================
   EMO-SHIFT TRAVEL — ICONOS PIXEL-ART DEL CATÁLOGO (ATUENDOS Y BUFANDAS)
   ------------------------------------------------------------
   Genera 15 iconos pixel-art 32x32 coincidentes con la paleta
   y silueta real de cada atuendo (8) y bufanda (7) en
   assets/char/nara_v2/icons/ (SIN tocar mochila).
   ============================================================ */
import fs from 'fs';
import path from 'path';
import http from 'http';
import { spawn } from 'child_process';

const ROOT = process.cwd();
const OUT_ICO = path.join(ROOT, 'assets', 'char', 'nara_v2', 'icons');

function findChrome() {
  for (const c of [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ]) if (fs.existsSync(c)) return c;
  throw new Error('Chrome not found');
}

const OUTFITS = {
  standard:    { base: '#3d6375', lit: '#5b8a9e', sh: '#243c4a', acc: '#efe2c6', style: 'coat' },
  longcoat:    { base: '#2c364e', lit: '#445478', sh: '#181e2e', acc: '#d8b25c', style: 'long' },
  shortjacket: { base: '#6c342c', lit: '#9a5240', sh: '#401c1c', acc: '#e5d4b6', style: 'short' },
  vest:        { base: '#40523c', lit: '#627856', sh: '#243024', acc: '#f2e6cf', style: 'vest' },
  hoodie:      { base: '#364a62', lit: '#54708c', sh: '#1e2a3c', acc: '#f2e6cf', style: 'hoodie' },
  berry:       { base: '#702a44', lit: '#9c4460', sh: '#42182a', acc: '#f2e4c8', style: 'dress' },
  station:     { base: '#243a46', lit: '#3a5866', sh: '#14222a', acc: '#e5c16c', style: 'station' },
  starnight:   { base: '#26224e', lit: '#403a76', sh: '#14122c', acc: '#f7e5a8', style: 'star' },
};

const SCARVES = {
  default: { base: '#c75a3c', lit: '#ea8e5c', sh: '#7e3028' },
  red:     { base: '#9e3030', lit: '#d65848', sh: '#601a22' },
  blue:    { base: '#38608a', lit: '#609ac4', sh: '#1c304e' },
  green:   { base: '#3a6c4a', lit: '#68a470', sh: '#1e3c2c' },
  gold:    { base: '#9e742c', lit: '#dcb458', sh: '#5e4018' },
  purple:  { base: '#624688', lit: '#9c7ac4', sh: '#34224c' },
  winter:  { base: '#94a4b6', lit: '#d6e0ea', sh: '#566274' },
};

const HTML = `<!doctype html><html><body><script>
const OUTFITS = __OUTFITS__;
const SCARVES = __SCARVES__;
function mkCanvas() {
  const c = document.createElement('canvas'); c.width = 32; c.height = 32;
  const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
  return { c, ctx };
}
function px(ctx, x, y, w, h, col) { ctx.fillStyle = col; ctx.fillRect(x * 2, y * 2, w * 2, h * 2); }

const out = {};
for (const [id, o] of Object.entries(OUTFITS)) {
  const { c, ctx } = mkCanvas();
  // 16x16 pixel-art coat/outfit scaled 2x -> 32x32 crisp icon
  const hBot = o.style === 'long' ? 14 : (o.style === 'short' ? 11 : 13);
  px(ctx, 4, 2, 8, 2, '#141824');
  px(ctx, 2, 4, 12, hBot - 3, '#141824');
  px(ctx, 3, 4, 10, hBot - 4, o.base);
  px(ctx, 3, 4, 4, hBot - 5, o.lit);
  px(ctx, 10, 5, 3, hBot - 5, o.sh);
  // Collar & shirt center
  px(ctx, 6, 3, 4, 2, o.acc);
  px(ctx, 7, 5, 2, hBot - 6, o.style === 'hoodie' ? o.lit : o.acc);
  if (o.style === 'hoodie') { px(ctx, 5, 2, 6, 2, o.lit); px(ctx, 7, 6, 1, 3, o.acc); px(ctx, 9, 6, 1, 3, o.acc); }
  if (o.style === 'station') { px(ctx, 3, 4, 3, 1, o.acc); px(ctx, 10, 4, 3, 1, o.acc); px(ctx, 6, 7, 1, 1, o.acc); px(ctx, 9, 7, 1, 1, o.acc); }
  if (o.style === 'star') { px(ctx, 5, 7, 1, 1, o.acc); px(ctx, 10, 9, 1, 1, o.acc); px(ctx, 4, 11, 8, 1, o.acc); }
  if (o.style === 'vest') { px(ctx, 2, 5, 2, 5, o.acc); px(ctx, 12, 5, 2, 5, o.acc); }
  if (o.style === 'dress') { px(ctx, 4, 9, 8, 1, o.acc); px(ctx, 2, 10, 12, 3, o.base); }
  if (o.style === 'short') { px(ctx, 4, 10, 8, 1, o.acc); }
  out[id] = c.toDataURL('image/png');
}

for (const [id, s] of Object.entries(SCARVES)) {
  const { c, ctx } = mkCanvas();
  // 16x16 pixel-art cozy wrapped scarf scaled 2x -> 32x32
  px(ctx, 3, 4, 10, 5, '#141824');
  px(ctx, 4, 5, 8, 3, s.base);
  px(ctx, 4, 5, 6, 1, s.lit);
  px(ctx, 4, 7, 8, 1, s.sh);
  // Hanging scarf tail
  px(ctx, 9, 8, 4, 6, '#141824');
  px(ctx, 10, 8, 2, 5, s.base);
  px(ctx, 10, 8, 1, 4, s.lit);
  px(ctx, 10, 13, 1, 1, s.sh);
  px(ctx, 12, 13, 1, 1, s.sh);
  out[id] = c.toDataURL('image/png');
}
window.__OUT__ = out;
window.__DONE__ = true;
</script></body></html>`;

async function run() {
  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(HTML.replace('__OUTFITS__', JSON.stringify(OUTFITS)).replace('__SCARVES__', JSON.stringify(SCARVES)));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const cdpPort = 9740 + Math.floor(Math.random() * 80);
  const userDataDir = 'C:\\Users\\jeiro\\.gemini\\antigravity\\brain\\3ecd71fa-1ac4-4d61-85f5-10c2ff89d2b2\\scratch\\chrome_wardrobe_ico_' + Date.now();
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
    for (let i = 0; i < 60; i++) {
      await new Promise(r => setTimeout(r, 100));
      const r = await send('Runtime.evaluate', { expression: 'window.__DONE__ === true', returnByValue: true });
      if (r.result?.value) break;
    }
    const out = JSON.parse((await send('Runtime.evaluate', { expression: 'JSON.stringify(window.__OUT__)', returnByValue: true })).result.value);
    fs.mkdirSync(OUT_ICO, { recursive: true });
    for (const [id, dataUrl] of Object.entries(out)) {
      fs.writeFileSync(path.join(OUT_ICO, `${id}.png`), Buffer.from(dataUrl.replace(/^data:image\/png;base64,/, ''), 'base64'));
    }
    console.log('WARDROBE_ICONS_OK:', Object.keys(out).length, 'icons generated');
    ws.close();
  } finally {
    chrome.kill('SIGKILL');
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }
}

run().catch(err => { console.error(err); process.exit(1); });
