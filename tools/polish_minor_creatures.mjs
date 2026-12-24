#!/usr/bin/env node
/* ============================================================
   EMO-SHIFT TRAVEL — PULIDO MODERADO DE CRIATURAS MENORES
   ------------------------------------------------------------
   Conserva 100% la silueta, dimensiones y ciclos de animación
   de las criaturas terrestres activas en assets/enemies/ground_v13/:
     • farolin (lobo musgoso, 47x25, 6f)
     • gotita  (lobo oscuro,  47x25, 6f)
     • ratico  (rata andén,   19x15, 6f)
     • brasita (brasa viva,   24x15, 6f)
     • ferrus  (gólem chatarra, 26x27, 4f)
   Mejora moderada:
     1) Alfa binaria limpia (sin bordes semitransparentes).
     2) Contorno exterior nítido #141824 estilo Nara donde faltaba
        (en especial ratico y bordes claros).
     3) Luz de borde superior-izquierda sutil coherente con la
        dirección de iluminación del mundo de Nara.
   ============================================================ */
import fs from 'fs';
import path from 'path';
import http from 'http';
import { spawn } from 'child_process';

const ROOT = process.cwd();
const BASE = path.join(ROOT, 'assets', 'enemies', 'ground_v13');
const BACKUP = 'C:\\Users\\jeiro\\.gemini\\antigravity\\brain\\3ecd71fa-1ac4-4d61-85f5-10c2ff89d2b2\\scratch\\backup_pre_refinement_v13\\ground_v13';

// Backup original ground_v13 once if not already backed up
if (!fs.existsSync(BACKUP)) {
  fs.cpSync(BASE, BACKUP, { recursive: true });
}

const SPECIES_CFG = {
  farolin: { n: 6, rim: [132, 166, 118], outlineMissing: false, rimStrength: 0.30 },
  gotita:  { n: 6, rim: [108, 156, 178], outlineMissing: false, rimStrength: 0.30 },
  ratico:  { n: 6, rim: [194, 206, 222], outlineMissing: true,  rimStrength: 0.25 },
  brasita: { n: 6, rim: [224, 134, 78],  outlineMissing: false, rimStrength: 0.32 },
  ferrus:  { n: 4, rim: [176, 186, 174], outlineMissing: false, rimStrength: 0.28 },
};

function findChrome() {
  for (const c of [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ]) if (fs.existsSync(c)) return c;
  throw new Error('Chrome not found');
}

const HTML = `<!doctype html><html><body><script>
const CFG = __CFG__;
function loadImg(u) {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = u; });
}
(async () => {
  const out = {};
  for (const [sp, cfg] of Object.entries(CFG)) {
    out[sp] = [];
    for (let f = 0; f < cfg.n; f++) {
      const img = await loadImg('/orig/' + sp + '/frame_' + f + '.png');
      const W = img.width, H = img.height;
      const cv = document.createElement('canvas');
      cv.width = W; cv.height = H;
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 0, 0);
      const id = ctx.getImageData(0, 0, W, H);
      const d = id.data;
      // 1) Binary alpha cleanup
      for (let i = 0; i < d.length; i += 4) d[i + 3] = d[i + 3] >= 128 ? 255 : 0;
      const snap = new Uint8ClampedArray(d);

      // 2) Add crisp #141824 outline ONLY on empty pixels adjacent to un-outlined sprites (ratico)
      if (cfg.outlineMissing) {
        for (let y = 0; y < H; y++) {
          for (let x = 0; x < W; x++) {
            const idx = (y * W + x) * 4;
            if (snap[idx + 3] > 0) continue;
            let adj = false;
            if (x > 0 && snap[idx - 4 + 3] > 0) adj = true;
            if (x < W - 1 && snap[idx + 4 + 3] > 0) adj = true;
            if (y > 0 && snap[idx - W * 4 + 3] > 0) adj = true;
            if (y < H - 1 && snap[idx + W * 4 + 3] > 0) adj = true;
            if (adj) { d[idx] = 20; d[idx + 1] = 24; d[idx + 2] = 36; d[idx + 3] = 255; }
          }
        }
      }

      // 3) Subtle top-left rim light on upper body pixels (matching Nara's top-left light source!)
      const snap2 = new Uint8ClampedArray(d);
      const [rr, rg, rb] = cfg.rim;
      const k = cfg.rimStrength;
      for (let y = 1; y < Math.floor(H * 0.68); y++) {
        for (let x = 1; x < W - 1; x++) {
          const idx = (y * W + x) * 4;
          if (snap2[idx + 3] === 0) continue;
          const r = snap2[idx], g = snap2[idx + 1], b = snap2[idx + 2];
          // Skip dark outline pixels and already bright warm eyes/sparks
          if (r + g + b < 85 || (r > 200 && g > 170)) continue;
          const upEmpty = snap2[((y - 1) * W + x) * 4 + 3] === 0;
          const upDark  = (snap2[((y - 1) * W + x) * 4] + snap2[((y - 1) * W + x) * 4 + 1] + snap2[((y - 1) * W + x) * 4 + 2]) < 95;
          if (upEmpty || upDark) {
            d[idx]     = Math.min(248, Math.round(r * (1 - k) + rr * k));
            d[idx + 1] = Math.min(248, Math.round(g * (1 - k) + rg * k));
            d[idx + 2] = Math.min(248, Math.round(b * (1 - k) + rb * k));
          }
        }
      }
      ctx.putImageData(id, 0, 0);
      out[sp].push(cv.toDataURL('image/png'));
    }
  }
  window.__OUT__ = out;
  window.__DONE__ = true;
})();
</script></body></html>`;

async function run() {
  const server = http.createServer((req, res) => {
    const u = (req.url || '/').split('?')[0];
    if (u === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(HTML.replace('__CFG__', JSON.stringify(SPECIES_CFG)));
      return;
    }
    if (u.startsWith('/orig/')) {
      const fp = path.join(BACKUP, u.slice(6));
      if (!fs.existsSync(fp)) { res.writeHead(404); res.end('404'); return; }
      res.writeHead(200, { 'Content-Type': 'image/png' });
      fs.createReadStream(fp).pipe(res);
      return;
    }
    res.writeHead(404); res.end('404');
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const cdpPort = 9710 + Math.floor(Math.random() * 80);
  const userDataDir = 'C:\\Users\\jeiro\\.gemini\\antigravity\\brain\\3ecd71fa-1ac4-4d61-85f5-10c2ff89d2b2\\scratch\\chrome_mob_polish_' + Date.now();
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
    for (let i = 0; i < 80; i++) {
      await new Promise(r => setTimeout(r, 100));
      const r = await send('Runtime.evaluate', { expression: 'window.__DONE__ === true', returnByValue: true });
      if (r.result?.value) break;
    }
    const out = JSON.parse((await send('Runtime.evaluate', { expression: 'JSON.stringify(window.__OUT__)', returnByValue: true })).result.value);
    let total = 0;
    for (const [sp, frames] of Object.entries(out)) {
      frames.forEach((dataUrl, i) => {
        fs.writeFileSync(path.join(BASE, sp, `frame_${i}.png`), Buffer.from(dataUrl.replace(/^data:image\/png;base64,/, ''), 'base64'));
        total++;
      });
    }
    console.log('POLISH_MINOR_CREATURES_OK: frames=' + total);
    ws.close();
  } finally {
    chrome.kill('SIGKILL');
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }
}

run().catch(err => { console.error(err); process.exit(1); });
