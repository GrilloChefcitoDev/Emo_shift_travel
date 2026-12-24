#!/usr/bin/env node
/* ============================================================
   EMO-SHIFT TRAVEL — REBUILD NARA EQUIPMENT PIXEL ART (v3.4)
   ------------------------------------------------------------
   Genera sprites pixel-art puros (sin antialiasing, contorno
   #141824 y sombreado 4-tonos Terraria x Voxel 2D) e iconos
   32x32 coincidentes para:
     • backpack.png (12x17 perfil 3/4 con manta enrollada atada)
     • beanie.png   (18x12 gorro de lana tejido con borde acanalado)
     • cassette.png (9x7 casete analógico de Tomás con carretes)
     • lantern.png  (10x13 farol de latón del Andén con asa superior)
   ============================================================ */
import fs from 'fs';
import path from 'path';
import http from 'http';
import { spawn } from 'child_process';

const ROOT = process.cwd();
const OUT_ACC = path.join(ROOT, 'assets', 'char', 'nara_v2', 'accessories');
const OUT_OBJ = path.join(ROOT, 'assets', 'char', 'nara_v2', 'objects');
const OUT_ICO = path.join(ROOT, 'assets', 'char', 'nara_v2', 'icons');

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

// Pixel-art blueprints (each char maps to exact Terraria x Voxel 2D palette hex)
const SPRITES = {
  // 12x17 — 3/4-profile travel backpack facing RIGHT (right edge hugs Nara's spine!)
  // Top: canvas bedroll neatly strapped with two dark leather straps (integrated, never floating)
  // Body: curved top flap, warm brown leather/canvas planes, brass buckle, lower side pocket
  backpack: {
    w: 12, h: 17,
    pal: {
      '.': null,
      'K': '#141824', // crisp Nara outline
      'r': '#efe2c6', // bedroll highlight
      'R': '#d4be96', // bedroll mid
      'q': '#9c8360', // bedroll shadow
      'D': '#3d2219', // dark leather strap / deep shadow
      'b': '#5c3324', // backpack shadow
      'B': '#854c35', // backpack mid leather
      'L': '#b36e4c', // backpack lit plane
      'H': '#d4956a', // backpack top/edge highlight
      'G': '#e8c468', // brass buckle / clasp
      'g': '#a87d32', // brass shadow
    },
    grid: [
      '...KKK..KK..',
      '..KrRKDKrRK.',
      '..KRqKDKRqK.',
      '..KqqKDKqqK.',
      '.KKDDDKKDDKK',
      '.KHLBBBBLLbK',
      'KHLBBBBBBBbK',
      'KHBBGGBBBbDK',
      'KLLBggBBBbDK',
      'KLBBBBBBBBbK',
      'KLLDDDDDDbbK',
      'KLLBBBBBBbbK',
      'KLBHBBBBbbbK',
      'KLBGBBBBbbbK',
      'KbbBBBBbbbbK',
      '.KbbbbbbbbK.',
      '..KKKKKKKK..',
    ],
  },

  // 18x12 — Snug knitted wool beanie hugging Nara's hair crown (facing RIGHT)
  beanie: {
    w: 18, h: 12,
    pal: {
      '.': null,
      'K': '#141824',
      'W': '#f5ebd6', // wool highlight
      'w': '#dfd0b4', // wool mid
      's': '#b39f82', // wool shadow
      'd': '#7a6854', // deep rib fold
      'a': '#c97b59', // subtle terracotta accent stripe
      'A': '#965239', // stripe shadow
    },
    grid: [
      '......KKKKKK......',
      '....KKWwwwwsKK....',
      '...KWwwwswwsssK...',
      '..KWwwswwwssddsK..',
      '.KWwwswwwwsssddsK.',
      '.KwwwswwwssssddsK.',
      '.KaaaaaaaAAAAAddK.',
      'KKWWWWwwwwssssddKK',
      'KWwWwWwWwssdsdsddK',
      'KWwWwWwWwssdsdsddK',
      '.KdsdsdsdsdsdsddK.',
      '..KKKKKKKKKKKKKK..',
    ],
  },

  // 9x7 — Crisp analog mixtape (Tomás's cassette) held in Nara's hand
  cassette: {
    w: 9, h: 7,
    pal: {
      '.': null,
      'K': '#141824',
      'C': '#4d6f8a', // tape shell lit
      'c': '#2e465c', // tape shell shadow
      'L': '#efe2c6', // paper label
      'a': '#d96c4e', // label warm stripe
      'W': '#f7f1e3', // spool hub
      'D': '#1d2633', // window dark
    },
    grid: [
      '.KKKKKKK.',
      'KCLaaaLCK',
      'KCLDWLDcK',
      'KcCDDDDcK',
      'KcCWCWCcK',
      'KcccccccK',
      '.KKKKKKK.',
    ],
  },

  // 10x13 — Brass station lantern held cleanly by top handle
  lantern: {
    w: 10, h: 13,
    pal: {
      '.': null,
      'K': '#141824',
      'G': '#e5c16c', // brass highlight
      'g': '#a87d32', // brass mid
      'd': '#69491c', // brass shadow
      'W': '#fff7d6', // flame core
      'Y': '#ffd470', // warm glow
      'O': '#e39642', // glass amber edge
    },
    grid: [
      '...KKKK...',
      '..KggggK..',
      '..K.KK.K..',
      '.KKGGGGKK.',
      '.KgddddgK.',
      '.KGOYYOGK.',
      '.KOYWWYOK.',
      '.KOYWWYOK.',
      '.KGOYYOGK.',
      '.KgddddgK.',
      '.KKGGGGKK.',
      '..KddddK..',
      '...KKKK...',
    ],
  },
};

const BUILD_HTML = `<!doctype html><html><body><script>
const SPRITES = __SPRITES__;
function renderSprite(spec) {
  const c = document.createElement('canvas');
  c.width = spec.w; c.height = spec.h;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  for (let y = 0; y < spec.h; y++) {
    const row = spec.grid[y] || '';
    for (let x = 0; x < spec.w; x++) {
      const col = spec.pal[row[x]];
      if (col) {
        ctx.fillStyle = col;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return c;
}
function renderIcon32(srcCanvas) {
  const c = document.createElement('canvas');
  c.width = 32; c.height = 32;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const sc = Math.max(1, Math.min(Math.floor(28 / srcCanvas.width), Math.floor(28 / srcCanvas.height)));
  const dw = srcCanvas.width * sc, dh = srcCanvas.height * sc;
  const dx = Math.floor((32 - dw) / 2), dy = Math.floor((32 - dh) / 2);
  ctx.drawImage(srcCanvas, 0, 0, srcCanvas.width, srcCanvas.height, dx, dy, dw, dh);
  return c;
}
const out = {};
for (const [name, spec] of Object.entries(SPRITES)) {
  const sp = renderSprite(spec);
  const ic = renderIcon32(sp);
  out[name] = { sprite: sp.toDataURL('image/png'), icon: ic.toDataURL('image/png') };
}
window.__OUT__ = out;
window.__DONE__ = true;
</script></body></html>`;

async function run() {
  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(BUILD_HTML.replace('__SPRITES__', JSON.stringify(SPRITES)));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const cdpPort = 9670 + Math.floor(Math.random() * 80);
  const userDataDir = 'C:\\Users\\jeiro\\.gemini\\antigravity\\brain\\3ecd71fa-1ac4-4d61-85f5-10c2ff89d2b2\\scratch\\chrome_eq_build_' + Date.now();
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
    const resStr = (await send('Runtime.evaluate', { expression: 'JSON.stringify(window.__OUT__)', returnByValue: true })).result.value;
    const out = JSON.parse(resStr);

    saveDataUrl(path.join(OUT_ACC, 'backpack.png'), out.backpack.sprite);
    saveDataUrl(path.join(OUT_ICO, 'backpack.png'), out.backpack.icon);
    saveDataUrl(path.join(OUT_ACC, 'beanie.png'), out.beanie.sprite);
    saveDataUrl(path.join(OUT_ICO, 'beanie.png'), out.beanie.icon);
    saveDataUrl(path.join(OUT_OBJ, 'cassette.png'), out.cassette.sprite);
    saveDataUrl(path.join(OUT_ICO, 'cassette.png'), out.cassette.icon);
    saveDataUrl(path.join(OUT_OBJ, 'lantern.png'), out.lantern.sprite);
    saveDataUrl(path.join(OUT_ICO, 'lantern.png'), out.lantern.icon);

    console.log('REBUILD_NARA_EQUIPMENT_OK: backpack(12x17), beanie(18x12), cassette(9x7), lantern(10x13) + 4 matching 32x32 icons');
    ws.close();
  } finally {
    chrome.kill('SIGKILL');
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }
}

run().catch(err => { console.error(err); process.exit(1); });
