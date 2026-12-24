#!/usr/bin/env node
/* ============================================================
   EMO-SHIFT TRAVEL — COMERCIAL OFICIAL 1080p 30fps (ESTÁNDAR AAA / DIRECT)
   ------------------------------------------------------------
   • 90.0 s · 1920x1080 · 30 fps · H.264 + AAC Estéreo 48 kHz
   • 4 escenas cinematográficas clave (La Espera, La Cinta, El Umbral, Seguir)
   • 7 secuencias de gameplay REAL limpio (SIN HUD ni banners) a 2x entero
   • Showcase rítmico de las 4 emociones (IRA, CALMA, MIEDO, ALEGRÍA) con
     cintas angulares de color y timbres armónicos sincronizados
   • Cadena de masterización WebAudio (DynamicsCompressorNode) + 5 pistas
     oficiales + click de casete, sub-grave cinematográfico y silbato de tren
   • Cierre de marca limpio sobre cielo estrellado del Andén Cero (>6.5 s)
   ============================================================ */
import fs from 'fs';
import path from 'path';
import http from 'http';
import { spawn } from 'child_process';

const ROOT = process.cwd();
const BRAIN = 'C:\\Users\\jeiro\\.gemini\\antigravity\\brain\\3ecd71fa-1ac4-4d61-85f5-10c2ff89d2b2';
const CLIPS_DIR = path.join(BRAIN, 'scratch', 'trailer_clips_pro');
const KEYFRAMES_DIR = path.join(BRAIN, 'scratch', 'trailer_keyframes_pro');
fs.mkdirSync(KEYFRAMES_DIR, { recursive: true });
fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'trailer', 'exports'), { recursive: true });

const ILLUSTS = {
  seq01: path.join(BRAIN, 'seq01_la_espera_v2_1798096190890.jpg'),
  seq02: path.join(BRAIN, 'seq02_la_cinta_1798096165346.jpg'),
  seq03: path.join(BRAIN, 'el_anden_cero_umbral_1798096286711.jpg'),
  seq06: path.join(BRAIN, 'sequence_06_seguir_cinematic_1798096026248.jpg'),
  logo:  path.join(ROOT, 'assets', 'logos', 'logo-emblema-transparente.png'),
};

const CLIPS_META = {};
for (const name of ['pro_l1_arrival','pro_ira_dash','pro_calma_water','pro_miedo_hidden','pro_alegria_sky','pro_boss_l6','pro_crystal_l13']) {
  const dir = path.join(CLIPS_DIR, name);
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.png')).sort() : [];
  CLIPS_META[name] = files.length;
}

function findChrome() {
  for (const c of [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ]) if (fs.existsSync(c)) return c;
  throw new Error('Chrome not found');
}

const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.ttf': 'font/ttf' };

async function run() {
  let savedFilePath = null;
  let savedBytes = 0;
  let savedMime = '';

  const server = http.createServer((req, res) => {
    const u = decodeURIComponent((req.url || '/').split('?')[0]);
    if (u === '/trailer.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(TRAILER_HTML.replace('__CLIPS_META__', JSON.stringify(CLIPS_META)));
      return;
    }
    if (u === '/upload-video' && req.method === 'POST') {
      const mime = String(req.headers['x-video-mime'] || 'video/mp4');
      const ext = mime.includes('mp4') ? '.mp4' : '.webm';
      savedMime = mime;
      savedFilePath = path.join(ROOT, 'trailer', 'exports', 'EMO_SHIFT_OFFICIAL_TRAILER_1080p' + ext);
      const ws = fs.createWriteStream(savedFilePath);
      req.on('data', chunk => { savedBytes += chunk.length; });
      req.pipe(ws);
      ws.on('finish', () => {
        fs.copyFileSync(savedFilePath, path.join(ROOT, 'dist', 'EMO_SHIFT_TRAVEL_TRAILER_OFICIAL_1080p' + ext));
        res.writeHead(200); res.end('OK');
      });
      return;
    }
    if (u.startsWith('/upload-kf/') && req.method === 'POST') {
      const name = path.basename(u.slice('/upload-kf/'.length));
      const chunks = [];
      req.on('data', c => chunks.push(c));
      req.on('end', () => {
        fs.writeFileSync(path.join(KEYFRAMES_DIR, name), Buffer.concat(chunks));
        res.writeHead(200); res.end('OK');
      });
      return;
    }
    if (u.startsWith('/ill/')) {
      const fp = ILLUSTS[u.slice(5)];
      if (!fp || !fs.existsSync(fp)) { res.writeHead(404); res.end('404'); return; }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(fp).pipe(res);
      return;
    }
    if (u.startsWith('/clip/')) {
      const fp = path.join(CLIPS_DIR, u.slice(6));
      if (!fs.existsSync(fp)) { res.writeHead(404); res.end('404'); return; }
      res.writeHead(200, { 'Content-Type': 'image/png' });
      fs.createReadStream(fp).pipe(res);
      return;
    }
    if (u.startsWith('/music/')) {
      const fp = path.join(ROOT, 'assets', 'musica', path.basename(u.slice(7)));
      if (!fs.existsSync(fp)) { res.writeHead(404); res.end('404'); return; }
      res.writeHead(200, { 'Content-Type': 'audio/mpeg' });
      fs.createReadStream(fp).pipe(res);
      return;
    }
    if (u.startsWith('/font/')) {
      const fp = path.join(ROOT, 'assets', 'fonts', path.basename(u.slice(6)));
      if (!fs.existsSync(fp)) { res.writeHead(404); res.end('404'); return; }
      res.writeHead(200, { 'Content-Type': 'font/ttf' });
      fs.createReadStream(fp).pipe(res);
      return;
    }
    res.writeHead(404); res.end('404');
  });

  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const cdpPort = 9950 + Math.floor(Math.random() * 40);
  const userDataDir = path.join(BRAIN, 'scratch', 'chrome_pro_enc_' + Date.now());
  fs.mkdirSync(userDataDir, { recursive: true });

  const chrome = spawn(findChrome(), [
    '--headless=new', '--no-sandbox', '--autoplay-policy=no-user-gesture-required',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
    '--window-size=1920,1080',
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
    await send('Page.navigate', { url: `http://127.0.0.1:${port}/trailer.html` });

    for (let i = 0; i < 380; i++) {
      await new Promise(r => setTimeout(r, 500));
      const r = await send('Runtime.evaluate', { expression: 'window.__STATUS__ || "INIT"', returnByValue: true });
      const st = r.result?.value || '';
      if (st.startsWith('ERR:')) throw new Error(st);
      if (st === 'DONE') break;
    }

    console.log('PRO_COMMERCIAL_ENCODED_OK:', JSON.stringify({
      file: savedFilePath,
      mime: savedMime,
      mb: +(savedBytes / 1048576).toFixed(2),
    }, null, 2));
    ws.close();
  } finally {
    chrome.kill('SIGKILL');
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }
}

const TRAILER_HTML = `<!doctype html><html><head><meta charset="utf-8">
<style>
@font-face { font-family: 'Silkscreen'; src: url('/font/Silkscreen-Regular.ttf') format('truetype'); font-weight: 400; }
@font-face { font-family: 'Silkscreen'; src: url('/font/Silkscreen-Bold.ttf') format('truetype'); font-weight: 700; }
body { margin:0; background:#000; overflow:hidden; }
</style></head><body>
<canvas id="c" width="1920" height="1080"></canvas>
<script>
const CLIPS_META = __CLIPS_META__;
const W = 1920, H = 1080, DURATION = 90.0;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');

function loadImg(url) {
  return new Promise((res, rej) => {
    const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Img fail: ' + url)); i.src = url;
  });
}

async function loadAudioBuf(ac, url) {
  const resp = await fetch(url);
  return await ac.decodeAudioData(await resp.arrayBuffer());
}

// Painterly 4-emotion brushstroke wipe (Ira -> Calma -> Miedo -> Alegría)
function drawBrushWipe(t01) {
  if (t01 <= 0 || t01 >= 1) return;
  const cols = ['#d46444', '#5aa2b5', '#8c75b5', '#ecc060'];
  ctx.save();
  const alpha = t01 < 0.5 ? (t01 * 2) : ((1 - t01) * 2);
  ctx.globalAlpha = Math.min(0.95, alpha * 1.25);
  for (let i = 0; i < 4; i++) {
    const prog = Math.max(0, Math.min(1, t01 * 1.4 - i * 0.1));
    const xEnd = prog * (W + 460) - 230;
    const yBase = 150 + i * 225;
    ctx.fillStyle = cols[i];
    ctx.beginPath();
    ctx.moveTo(-120, yBase - 145);
    ctx.quadraticCurveTo(xEnd * 0.5, yBase - 210 + Math.sin(i * 2.1 + t01 * 6) * 55, xEnd, yBase - 60);
    ctx.quadraticCurveTo(xEnd + 95, yBase + 45, xEnd - 45, yBase + 165);
    ctx.quadraticCurveTo(xEnd * 0.5, yBase + 225, -120, yBase + 155);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawCoverKenBurns(img, zoom0, zoom1, panX0, panX1, panY0, panY1, k) {
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const z = zoom0 + (zoom1 - zoom0) * k;
  const px = panX0 + (panX1 - panX0) * k;
  const py = panY0 + (panY1 - panY0) * k;
  const baseScale = Math.max(W / img.width, H / img.height) * z;
  const dw = img.width * baseScale, dh = img.height * baseScale;
  ctx.drawImage(img, (W - dw) / 2 + px, (H - dh) / 2 + py, dw, dh);
  ctx.restore();
}

function drawGameplayFrame(frames, tLocal, fps = 30, darkVignette = 0.20, tintColor = null, tintAlpha = 0) {
  if (!frames || !frames.length) return;
  const idx = Math.min(frames.length - 1, Math.max(0, Math.floor(tLocal * fps) % frames.length));
  ctx.save();
  ctx.imageSmoothingEnabled = false; // Exact 2x integer pixel art!
  ctx.drawImage(frames[idx], 0, 0, W, H);
  if (tintColor && tintAlpha > 0) {
    ctx.globalAlpha = tintAlpha;
    ctx.fillStyle = tintColor;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }
  const g = ctx.createRadialGradient(W/2, H/2, H*0.38, W/2, H/2, W*0.66);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(5,8,14,' + darkVignette + ')');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

function drawLetterbox(amount) {
  if (amount <= 0) return;
  const bh = Math.round(86 * amount);
  ctx.fillStyle = '#05070b';
  ctx.fillRect(0, 0, W, bh);
  ctx.fillRect(0, H - bh, W, bh);
}

// Nintendo Direct / Film-grade floating subtitle (NO ugly black box — clean soft shadow!)
function drawCinemaSub(speaker, text, alpha) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // Soft bottom readability gradient
  const g = ctx.createLinearGradient(0, H - 220, 0, H);
  g.addColorStop(0, 'rgba(5,7,11,0)');
  g.addColorStop(1, 'rgba(5,7,11,0.82)');
  ctx.fillStyle = g;
  ctx.fillRect(0, H - 220, W, 220);

  if (speaker) {
    ctx.font = '700 18px Silkscreen, monospace';
    ctx.fillStyle = speaker.includes('TOMÁS') ? '#f0ca72' : '#9ee2e8';
    ctx.shadowColor = 'rgba(0,0,0,0.95)'; ctx.shadowBlur = 10;
    ctx.fillText(speaker, W / 2, H - 128);
  }
  ctx.font = '400 32px Georgia, serif';
  ctx.fillStyle = '#f8f3e8';
  ctx.shadowColor = 'rgba(0,0,0,0.98)'; ctx.shadowBlur = 14;
  ctx.fillText(text, W / 2, H - 86);
  ctx.restore();
}

// Nintendo Direct angled emotion lower-third showcase badge (NEVER covers Nara!)
function drawEmotionBadge(name, subtitle, accentHex, tLocal, dur) {
  const enter = Math.min(1, tLocal / 0.28);
  const exit = Math.min(1, (dur - tLocal) / 0.32);
  const a = Math.max(0, Math.min(1, enter, exit));
  if (a <= 0.01) return;
  const slideX = (1 - enter) * -120;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.translate(72 + slideX, H - 175);
  // Sleek dark slate angled plate
  ctx.fillStyle = 'rgba(10, 15, 22, 0.90)';
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(540, 0); ctx.lineTo(508, 98); ctx.lineTo(0, 98); ctx.closePath();
  ctx.fill();
  // Crisp accent bar on left
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 12, 98);
  ctx.fillRect(12, 0, 528, 3);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = '700 34px Silkscreen, monospace';
  ctx.fillStyle = accentHex;
  ctx.fillText(name, 30, 36);
  ctx.font = '700 17px Silkscreen, monospace';
  ctx.fillStyle = '#efe8d8';
  ctx.fillText(subtitle, 30, 72);
  ctx.restore();
}

function drawStarryNight(t) {
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#070b14');
  bg.addColorStop(0.55, '#0e1726');
  bg.addColorStop(1, '#090e16');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  // Crisp twinkling pixel stars
  for (let i = 0; i < 95; i++) {
    const sx = (i * 211 + 37) % W;
    const sy = (i * 97 + 19) % (H * 0.85);
    const tw = 0.25 + 0.65 * Math.abs(Math.sin(t * (1.2 + (i % 4) * 0.4) + i));
    ctx.fillStyle = (i % 7 === 0) ? '#f0ca72' : '#d6e4f2';
    ctx.globalAlpha = tw;
    const sz = (i % 9 === 0) ? 4 : 2;
    ctx.fillRect(sx, sy, sz, sz);
  }
  ctx.globalAlpha = 1;
}

function drawParticles(t, count = 30) {
  const cols = ['#e07a5f', '#72c2cf', '#b59ce0', '#f0ca72'];
  ctx.save();
  for (let i = 0; i < count; i++) {
    const px = ((i * 197 + t * (20 + (i % 5) * 8)) % (W + 80)) - 40;
    const py = ((i * 113 - t * (14 + (i % 4) * 6)) % (H + 80) + H + 80) % (H + 80) - 40;
    ctx.globalAlpha = 0.25 + 0.35 * Math.sin(t * 2.4 + i);
    ctx.fillStyle = cols[i % 4];
    const sz = (i % 3 === 0) ? 6 : 4;
    ctx.fillRect(Math.round(px), Math.round(py), sz, sz);
  }
  ctx.restore();
}

// Broadcast WebAudio Mastering Chain (DynamicsCompressor + 5 official tracks + tactile SFX)
function scheduleAudio(ac, dest, bufs) {
  const t0 = ac.currentTime + 0.1;
  const comp = ac.createDynamicsCompressor();
  comp.threshold.setValueAtTime(-14, t0);
  comp.knee.setValueAtTime(18, t0);
  comp.ratio.setValueAtTime(4, t0);
  comp.attack.setValueAtTime(0.005, t0);
  comp.release.setValueAtTime(0.18, t0);
  const master = ac.createGain();
  master.gain.setValueAtTime(0.92, t0);
  master.connect(comp); comp.connect(dest);

  function playTrack(buf, startSec, offsetSec, durSec, peakGain, fadeIn, fadeOut) {
    if (!buf) return;
    const src = ac.createBufferSource();
    src.buffer = buf; src.loop = true;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0 + startSec);
    g.gain.linearRampToValueAtTime(peakGain, t0 + startSec + fadeIn);
    g.gain.setValueAtTime(peakGain, t0 + startSec + durSec - fadeOut);
    g.gain.linearRampToValueAtTime(0.0001, t0 + startSec + durSec);
    src.connect(g); g.connect(master);
    src.start(t0 + startSec, offsetSec % buf.duration, durSec + 0.2);
  }

  function playChime(sec, freqs, gain = 0.16, dur = 0.85) {
    freqs.forEach((f, idx) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, t0 + sec + idx * 0.055);
      g.gain.setValueAtTime(0.0001, t0 + sec + idx * 0.055);
      g.gain.linearRampToValueAtTime(gain, t0 + sec + idx * 0.055 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + sec + idx * 0.055 + dur);
      o.connect(g); g.connect(master);
      o.start(t0 + sec + idx * 0.055); o.stop(t0 + sec + idx * 0.055 + dur + 0.05);
    });
  }

  function playSubDrop(sec, dur = 1.2) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(110, t0 + sec);
    o.frequency.exponentialRampToValueAtTime(38, t0 + sec + dur);
    g.gain.setValueAtTime(0.0001, t0 + sec);
    g.gain.linearRampToValueAtTime(0.42, t0 + sec + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + sec + dur);
    o.connect(g); g.connect(master);
    o.start(t0 + sec); o.stop(t0 + sec + dur + 0.05);
  }

  // Score Arc
  playTrack(bufs.calma,   0.0,  2, 31.5, 0.56, 2.2, 2.2);
  playTrack(bufs.ira,     30.5, 4, 13.0, 0.62, 1.2, 1.5);
  playTrack(bufs.alegria, 42.5, 6, 12.5, 0.64, 1.2, 1.5);
  playTrack(bufs.miedo,   53.8, 3, 14.0, 0.68, 1.0, 1.5);
  playTrack(bufs.ending,  66.5, 10, 23.0, 0.80, 1.5, 3.8);

  // Cassette PLAY click (11.0s)
  const clickOsc = ac.createOscillator(), clickG = ac.createGain();
  clickOsc.type = 'triangle';
  clickOsc.frequency.setValueAtTime(260, t0 + 11.0);
  clickOsc.frequency.exponentialRampToValueAtTime(70, t0 + 11.08);
  clickG.gain.setValueAtTime(0.0001, t0 + 10.99);
  clickG.gain.linearRampToValueAtTime(0.55, t0 + 11.005);
  clickG.gain.exponentialRampToValueAtTime(0.0001, t0 + 11.10);
  clickOsc.connect(clickG); clickG.connect(master);
  clickOsc.start(t0 + 10.99); clickOsc.stop(t0 + 11.12);

  // 4 Emotion-shift chimes (Direct showcase beats!)
  playChime(31.0, [329.6, 440.0], 0.14, 0.6);        // IRA
  playChime(37.0, [392.0, 523.3], 0.14, 0.7);        // CALMA
  playChime(43.0, [311.1, 466.2], 0.14, 0.7);        // MIEDO
  playChime(48.0, [523.3, 659.3, 784.0], 0.14, 0.8); // ALEGRÍA

  // Cinematic sub-bass drops before Boss (54.0s) and before Logo (80.0s)
  playSubDrop(54.0, 1.1);
  playSubDrop(80.2, 1.4);

  // Distant nostalgic train whistle at El Umbral (19.0s) and Title Reveal (81.4s)
  for (const wt of [19.0, 81.4]) {
    for (const freq of [392, 493.88]) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq, t0 + wt);
      o.frequency.linearRampToValueAtTime(freq * 0.985, t0 + wt + 2.5);
      g.gain.setValueAtTime(0.0001, t0 + wt);
      g.gain.linearRampToValueAtTime(0.075, t0 + wt + 0.45);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + wt + 2.7);
      o.connect(g); g.connect(master);
      o.start(t0 + wt); o.stop(t0 + wt + 2.8);
    }
  }
}

(async () => {
  try {
    window.__STATUS__ = 'LOADING';
    await document.fonts.ready;

    const ill = {};
    for (const k of ['seq01','seq02','seq03','seq06','logo']) ill[k] = await loadImg('/ill/' + k);
    const clips = {};
    for (const [name, count] of Object.entries(CLIPS_META)) {
      clips[name] = [];
      for (let i = 0; i < count; i++) {
        clips[name].push(await loadImg('/clip/' + name + '/f_' + String(i).padStart(3, '0') + '.png'));
      }
    }

    const ac = new AudioContext();
    const dest = ac.createMediaStreamDestination();
    const bufs = {
      calma:   await loadAudioBuf(ac, '/music/calma.mp3'),
      ira:     await loadAudioBuf(ac, '/music/ira.mp3'),
      alegria: await loadAudioBuf(ac, '/music/alegria.mp3'),
      miedo:   await loadAudioBuf(ac, '/music/miedo.mp3'),
      ending:  await loadAudioBuf(ac, '/music/ending.mp3'),
    };

    const mimeChoices = [
      'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
      'video/mp4;codecs=avc1,mp4a.40.2',
      'video/mp4',
      'video/webm;codecs=vp9,opus',
    ];
    const chosenMime = mimeChoices.find(m => MediaRecorder.isTypeSupported(m)) || 'video/webm';
    const vStream = cv.captureStream(30);
    const combined = new MediaStream([...vStream.getVideoTracks(), ...dest.stream.getAudioTracks()]);
    const rec = new MediaRecorder(combined, { mimeType: chosenMime, videoBitsPerSecond: 9000000, audioBitsPerSecond: 192000 });
    const chunks = [];
    rec.ondataavailable = e => { if (e.data && e.data.size > 0) chunks.push(e.data); };
    const recDone = new Promise(res => { rec.onstop = res; });

    window.__STATUS__ = 'RECORDING';
    scheduleAudio(ac, dest, bufs);
    rec.start(1000);

    const kfTargets = [6, 33, 45, 74, 85];
    const kfCaptured = new Set();
    const startWall = performance.now();

    function renderAt(t) {
      ctx.fillStyle = '#05070b';
      ctx.fillRect(0, 0, W, H);

      // ACTO I — 00:00–00:10: LA ESPERA
      if (t < 10.0) {
        drawCoverKenBurns(ill.seq01, 1.02, 1.11, 0, -24, 0, -8, t / 10.0);
        drawLetterbox(1);
        if (t < 1.5) { ctx.fillStyle = 'rgba(0,0,0,' + (1 - t / 1.5) + ')'; ctx.fillRect(0, 0, W, H); }
        if (t >= 2.6 && t <= 9.2) drawCinemaSub('NARA', '«Hay días en los que esperar cuesta más que seguir caminando.»', Math.min(1, (t - 2.6) * 2, (9.2 - t) * 2));
        if (t > 9.3) { ctx.fillStyle = 'rgba(0,0,0,' + ((t - 9.3) / 0.7) + ')'; ctx.fillRect(0, 0, W, H); }
      }
      // ACTO I — 00:10–00:19: LA SEÑAL (CINTA)
      else if (t < 19.0) {
        const tl = t - 10.0;
        drawCoverKenBurns(ill.seq02, 1.04, 1.16, 8, -14, 6, -10, tl / 9.0);
        drawParticles(t, 24);
        drawLetterbox(1);
        if (tl < 0.6) { ctx.fillStyle = 'rgba(0,0,0,' + (1 - tl / 0.6) + ')'; ctx.fillRect(0, 0, W, H); }
        if (tl >= 1.8 && tl <= 5.2) drawCinemaSub('RECUERDO DE TOMÁS', '«¿Te acuerdas de esta cinta?»', Math.min(1, (tl - 1.8) * 2.2, (5.2 - tl) * 2.2));
        else if (tl >= 5.6 && tl <= 7.8) drawCinemaSub('NARA', '«Sí…»', Math.min(1, (tl - 5.6) * 2.5, (7.8 - tl) * 2.5));
        if (tl >= 7.6) drawBrushWipe((tl - 7.6) / 2.2);
      }
      // ACTO II — 00:19–00:31: EL ANDÉN CERO
      else if (t < 31.0) {
        const tl = t - 19.0;
        if (tl < 8.0) {
          drawCoverKenBurns(ill.seq03, 1.02, 1.13, -16, 20, 4, -8, tl / 8.0);
          drawParticles(t, 26);
          drawLetterbox(1);
        } else {
          drawGameplayFrame(clips.pro_l1_arrival, tl - 8.0, 28, 0.22);
          drawLetterbox(Math.max(0, 1 - (tl - 8.0) * 0.8));
        }
        if (tl < 1.1) drawBrushWipe(0.5 + (tl / 1.1) * 0.5);
        if (tl >= 1.5 && tl <= 4.5) drawCinemaSub('RECUERDO DE TOMÁS', '«Pensé que tardarías más.»', Math.min(1, (tl - 1.5) * 2.2, (4.5 - tl) * 2.2));
        else if (tl >= 4.8 && tl <= 7.2) drawCinemaSub('NARA', '«¿Dónde estamos?»', Math.min(1, (tl - 4.8) * 2.5, (7.2 - tl) * 2.5));
        else if (tl >= 7.6 && tl <= 11.2) drawCinemaSub('RECUERDO DE TOMÁS', '«Vamos a descubrirlo.»', Math.min(1, (tl - 7.6) * 2.2, (11.2 - tl) * 2.2));
      }
      // ACTO III — 00:31–00:54: SHOWCASE DE LAS 4 EMOCIONES (PURE NINTENDO DIRECT!)
      else if (t < 37.0) {
        const tl = t - 31.0;
        drawGameplayFrame(clips.pro_ira_dash, tl, 28, 0.16);
        drawEmotionBadge('IRA', 'ROMPE EL CAMINO', '#e67150', tl, 5.6);
      } else if (t < 43.0) {
        const tl = t - 37.0;
        drawGameplayFrame(clips.pro_calma_water, tl, 28, 0.16);
        drawEmotionBadge('CALMA', 'CRUZA LA MAREA', '#6ec4cf', tl, 5.6);
      } else if (t < 48.0) {
        const tl = t - 43.0;
        drawGameplayFrame(clips.pro_miedo_hidden, tl, 28, 0.20);
        drawEmotionBadge('MIEDO', 'REVELA LO OCULTO', '#b39ce0', tl, 4.6);
      } else if (t < 54.0) {
        const tl = t - 48.0;
        drawGameplayFrame(clips.pro_alegria_sky, tl, 28, 0.15);
        drawEmotionBadge('ALEGRÍA', 'ALCANZA EL CIELO', '#f0ca72', tl, 5.6);
      }
      // ACTO IV — 00:54–01:07: TENSIÓN Y PELIGRO
      else if (t < 67.0) {
        const tl = t - 54.0;
        if (tl >= 10.8 && tl <= 11.02) {
          ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); // 3-frame heartbeat blackout
        } else if (tl < 6.5) {
          drawGameplayFrame(clips.pro_boss_l6, tl, 26, 0.50);
        } else {
          drawGameplayFrame(clips.pro_crystal_l13, tl - 6.5, 28, 0.26);
        }
        drawLetterbox(0.65);
        if (tl >= 1.2 && tl <= 7.2) drawCinemaSub('RECUERDO DE TOMÁS', '«No todo aquí será fácil de mirar.»', Math.min(1, (tl - 1.2) * 2.2, (7.2 - tl) * 2.2));
        else if (tl >= 7.8 && tl <= 10.6) drawCinemaSub('NARA', '«Lo sé.»', Math.min(1, (tl - 7.8) * 2.5, (10.6 - tl) * 2.5));
      }
      // ACTO IV — 01:07–01:20: CLÍMAX HEROICO + HORIZONTE
      else if (t < 80.0) {
        const tl = t - 67.0;
        if (tl < 1.8)      drawGameplayFrame(clips.pro_ira_dash, tl + 0.8, 30, 0.16);
        else if (tl < 3.4) drawGameplayFrame(clips.pro_alegria_sky, tl - 1.2, 30, 0.14);
        else if (tl < 5.0) drawGameplayFrame(clips.pro_calma_water, tl - 2.6, 30, 0.16);
        else {
          drawCoverKenBurns(ill.seq06, 1.03, 1.15, 0, 0, 12, -20, (tl - 5.0) / 8.0);
          drawParticles(t, 36);
          drawLetterbox(1);
        }
        if (tl >= 1.0 && tl <= 5.2) drawCinemaSub('NARA', '«No necesito recordarlo todo hoy.»', Math.min(1, (tl - 1.0) * 2.2, (5.2 - tl) * 2.2));
        else if (tl >= 6.0 && tl <= 11.6) drawCinemaSub('NARA', '«Solo necesito encontrar el siguiente paso.»', Math.min(1, (tl - 6.0) * 2.2, (11.6 - tl) * 2.2));
        if (tl >= 11.6) drawBrushWipe((tl - 11.6) / 2.2);
      }
      // CIERRE — 01:20–01:30: LOGO COMERCIAL ULTRA-LIMPIO (>6.5 s)
      else {
        const tl = t - 80.0;
        drawStarryNight(t);
        drawParticles(t, 34);

        const logoAlpha = Math.min(1, Math.max(0, (tl - 0.5) / 0.9));
        const logoScale = 0.92 + 0.08 * Math.min(1, tl / 3.5);
        const lSize = Math.round(640 * logoScale);
        ctx.save();
        ctx.globalAlpha = logoAlpha;
        ctx.drawImage(ill.logo, (W - lSize) / 2, (H - lSize) / 2 - 66, lSize, lSize);
        ctx.restore();

        if (tl >= 1.7) {
          const a = Math.min(1, (tl - 1.7) / 0.9);
          ctx.save();
          ctx.globalAlpha = a;
          ctx.textAlign = 'center';
          ctx.font = '700 20px Silkscreen, monospace';
          ctx.fillStyle = '#c8d6e2';
          ctx.fillText('24 NIVELES  ·  4 EMOCIONES  ·  4 JEFES  ·  3 FINALES', W / 2, H - 148);
          ctx.font = '700 26px Silkscreen, monospace';
          ctx.fillStyle = '#f0ca72';
          ctx.fillText('JUEGA AHORA EN ITCH.IO   ·   GRILLO STUDIO', W / 2, H - 96);
          ctx.restore();
        }
        if (tl < 1.1) drawBrushWipe(0.5 + (tl / 1.1) * 0.5);
        if (tl > 8.6) {
          ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, (tl - 8.6) / 1.4) + ')';
          ctx.fillRect(0, 0, W, H);
        }
      }
    }

    await new Promise(resolve => {
      const tick = () => {
        const t = (performance.now() - startWall) / 1000;
        renderAt(Math.min(DURATION, t));
        for (const kt of kfTargets) {
          if (!kfCaptured.has(kt) && t >= kt) {
            kfCaptured.add(kt);
            cv.toBlob(b => { if (b) fetch('/upload-kf/pro_kf_' + String(kt).padStart(2, '0') + 's.png', { method: 'POST', body: b }); }, 'image/png');
          }
        }
        if (t < DURATION) setTimeout(tick, 33);
        else resolve();
      };
      tick();
    });

    rec.stop();
    await recDone;
    await ac.close();

    window.__STATUS__ = 'UPLOADING';
    const blob = new Blob(chunks, { type: chosenMime });
    await fetch('/upload-video', { method: 'POST', headers: { 'X-Video-Mime': chosenMime }, body: blob });
    window.__STATUS__ = 'DONE';
  } catch (err) {
    window.__STATUS__ = 'ERR:' + String(err && err.stack || err);
  }
})();
</script></body></html>`;

run().catch(err => { console.error(err); process.exit(1); });
