#!/usr/bin/env node
/* Renders punchy 25-second 1920x1080 @ 30fps Short Teaser MP4 for Reels/itch.io/Social */
import fs from 'fs';
import path from 'path';
import http from 'http';
import { spawn } from 'child_process';

const ROOT = process.cwd();
const BRAIN = 'C:\\Users\\jeiro\\.gemini\\antigravity\\brain\\3ecd71fa-1ac4-4d61-85f5-10c2ff89d2b2';
const CLIPS_DIR = path.join(BRAIN, 'scratch', 'trailer_clips_pro');

const ILLUSTS = {
  seq02: path.join(BRAIN, 'seq02_la_cinta_1798096165346.jpg'),
  seq03: path.join(BRAIN, 'el_anden_cero_umbral_1798096286711.jpg'),
  seq06: path.join(BRAIN, 'sequence_06_seguir_cinematic_1798096026248.jpg'),
  logo:  path.join(ROOT, 'assets', 'logos', 'logo-emblema-transparente.png'),
};

const CLIPS_META = {};
for (const name of ['pro_ira_dash','pro_calma_water','pro_miedo_hidden','pro_alegria_sky','pro_boss_l6']) {
  const dir = path.join(CLIPS_DIR, name);
  CLIPS_META[name] = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.png')).length : 0;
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
  let outPath = null, bytes = 0;
  const server = http.createServer((req, res) => {
    const u = decodeURIComponent((req.url || '/').split('?')[0]);
    if (u === '/teaser.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(HTML.replace('__CLIPS_META__', JSON.stringify(CLIPS_META)));
      return;
    }
    if (u === '/upload' && req.method === 'POST') {
      const mime = String(req.headers['x-video-mime'] || 'video/mp4');
      const ext = mime.includes('mp4') ? '.mp4' : '.webm';
      outPath = path.join(ROOT, 'trailer', 'exports', 'EMO_SHIFT_TEASER_25s_1080p' + ext);
      const ws = fs.createWriteStream(outPath);
      req.on('data', c => { bytes += c.length; });
      req.pipe(ws);
      ws.on('finish', () => { res.writeHead(200); res.end('OK'); });
      return;
    }
    if (u.startsWith('/ill/')) {
      const fp = ILLUSTS[u.slice(5)];
      if (!fp || !fs.existsSync(fp)) { res.writeHead(404); res.end('404'); return; }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(fp).pipe(res); return;
    }
    if (u.startsWith('/clip/')) {
      const fp = path.join(CLIPS_DIR, u.slice(6));
      if (!fs.existsSync(fp)) { res.writeHead(404); res.end('404'); return; }
      res.writeHead(200, { 'Content-Type': 'image/png' }); fs.createReadStream(fp).pipe(res); return;
    }
    if (u.startsWith('/music/')) {
      const fp = path.join(ROOT, 'assets', 'musica', path.basename(u.slice(7)));
      if (!fs.existsSync(fp)) { res.writeHead(404); res.end('404'); return; }
      res.writeHead(200, { 'Content-Type': 'audio/mpeg' }); fs.createReadStream(fp).pipe(res); return;
    }
    if (u.startsWith('/font/')) {
      const fp = path.join(ROOT, 'assets', 'fonts', path.basename(u.slice(6)));
      if (!fs.existsSync(fp)) { res.writeHead(404); res.end('404'); return; }
      res.writeHead(200, { 'Content-Type': 'font/ttf' }); fs.createReadStream(fp).pipe(res); return;
    }
    res.writeHead(404); res.end('404');
  });

  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const cdpPort = 9935;
  const userDataDir = path.join(BRAIN, 'scratch', 'chrome_teaser25_' + Date.now());
  fs.mkdirSync(userDataDir, { recursive: true });

  const chrome = spawn(findChrome(), [
    '--headless=new', '--no-sandbox', '--autoplay-policy=no-user-gesture-required',
    '--window-size=1920,1080', `--remote-debugging-port=${cdpPort}`, `--user-data-dir=${userDataDir}`, 'about:blank',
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
    await send('Page.navigate', { url: `http://127.0.0.1:${port}/teaser.html` });
    for (let i = 0; i < 160; i++) {
      await new Promise(r => setTimeout(r, 400));
      const r = await send('Runtime.evaluate', { expression: 'window.__STATUS__ || "INIT"', returnByValue: true });
      const st = r.result?.value || '';
      if (st.startsWith('ERR:')) throw new Error(st);
      if (st === 'DONE') break;
    }
    console.log('TEASER_25S_OK:', JSON.stringify({ file: outPath, mb: +(bytes / 1048576).toFixed(2) }));
    ws.close();
  } finally {
    chrome.kill('SIGKILL');
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }
}

const HTML = `<!doctype html><html><head><meta charset="utf-8">
<style>@font-face{font-family:'Silkscreen';src:url('/font/Silkscreen-Bold.ttf') format('truetype');font-weight:700;}body{margin:0;background:#000;overflow:hidden;}</style>
</head><body><canvas id="c" width="1920" height="1080"></canvas><script>
const CLIPS_META = __CLIPS_META__;
const W=1920, H=1080, DUR=25.0;
const cv=document.getElementById('c'), ctx=cv.getContext('2d');
const loadImg = u => new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=rej; i.src=u; });
function drawCover(img, z0, z1, k){
  ctx.save(); ctx.imageSmoothingEnabled=true;
  const s=Math.max(W/img.width, H/img.height)*(z0+(z1-z0)*k);
  ctx.drawImage(img, (W-img.width*s)/2, (H-img.height*s)/2, img.width*s, img.height*s); ctx.restore();
}
function drawGP(frames, tl){
  if(!frames||!frames.length) return;
  ctx.save(); ctx.imageSmoothingEnabled=false;
  ctx.drawImage(frames[Math.floor(tl*28)%frames.length], 0, 0, W, H); ctx.restore();
}
function drawBadge(name, sub, col){
  ctx.save(); ctx.translate(64, H-160);
  ctx.fillStyle='rgba(10,15,22,0.9)'; ctx.fillRect(0,0,470,90);
  ctx.fillStyle=col; ctx.fillRect(0,0,12,90);
  ctx.font='700 32px Silkscreen, monospace'; ctx.fillStyle=col; ctx.fillText(name, 26, 38);
  ctx.font='700 16px Silkscreen, monospace'; ctx.fillStyle='#f2ece1'; ctx.fillText(sub, 26, 72);
  ctx.restore();
}
(async()=>{
  try{
    await document.fonts.ready;
    const ill={}; for(const k of ['seq02','seq03','seq06','logo']) ill[k]=await loadImg('/ill/'+k);
    const clips={};
    for(const [n,cnt] of Object.entries(CLIPS_META)){
      clips[n]=[]; for(let i=0;i<cnt;i++) clips[n].push(await loadImg('/clip/'+n+'/f_'+String(i).padStart(3,'0')+'.png'));
    }
    const ac=new AudioContext(), dest=ac.createMediaStreamDestination();
    const buf=await ac.decodeAudioData(await (await fetch('/music/ending.mp3')).arrayBuffer());
    const src=ac.createBufferSource(); src.buffer=buf;
    const g=ac.createGain();
    g.gain.setValueAtTime(0.01, ac.currentTime);
    g.gain.linearRampToValueAtTime(0.75, ac.currentTime+1.2);
    g.gain.setValueAtTime(0.75, ac.currentTime+22.0);
    g.gain.linearRampToValueAtTime(0.001, ac.currentTime+25.0);
    src.connect(g); g.connect(dest); src.start(ac.currentTime, 12, 25.5);

    const mime=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus'].find(m=>MediaRecorder.isTypeSupported(m))||'video/webm';
    const rec=new MediaRecorder(new MediaStream([...cv.captureStream(30).getVideoTracks(),...dest.stream.getAudioTracks()]),{mimeType:mime,videoBitsPerSecond:8000000});
    const chunks=[]; rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
    const done=new Promise(r=>rec.onstop=r);
    rec.start(1000);
    const t0=performance.now();
    await new Promise(resolve=>{
      const tick=()=>{
        const t=(performance.now()-t0)/1000;
        ctx.fillStyle='#060a12'; ctx.fillRect(0,0,W,H);
        if(t<3.5){ drawCover(ill.seq02,1.04,1.14,t/3.5); }
        else if(t<6.5){ drawCover(ill.seq03,1.02,1.12,(t-3.5)/3.0); }
        else if(t<9.5){ drawGP(clips.pro_ira_dash,t-6.5); drawBadge('IRA','ROMPE EL CAMINO','#e67150'); }
        else if(t<12.5){ drawGP(clips.pro_calma_water,t-9.5); drawBadge('CALMA','CRUZA LA MAREA','#6ec4cf'); }
        else if(t<15.0){ drawGP(clips.pro_miedo_hidden,t-12.5); drawBadge('MIEDO','REVELA LO OCULTO','#b39ce0'); }
        else if(t<17.5){ drawGP(clips.pro_alegria_sky,t-15.0); drawBadge('ALEGRÍA','ALCANZA EL CIELO','#f0ca72'); }
        else if(t<20.0){ drawCover(ill.seq06,1.04,1.14,(t-17.5)/2.5); }
        else {
          const tl=t-20.0;
          ctx.fillStyle='#080d17'; ctx.fillRect(0,0,W,H);
          const sz=620; ctx.drawImage(ill.logo,(W-sz)/2,(H-sz)/2-56,sz,sz);
          ctx.textAlign='center'; ctx.font='700 24px Silkscreen, monospace'; ctx.fillStyle='#f0ca72';
          ctx.fillText('PRUEBA LA DEMO EN ITCH.IO  ·  GRILLO STUDIO', W/2, H-98);
          if(tl>4.2){ ctx.fillStyle='rgba(0,0,0,'+Math.min(1,(tl-4.2)/0.8)+')'; ctx.fillRect(0,0,W,H); }
        }
        if(t<DUR) setTimeout(tick,33); else resolve();
      };
      tick();
    });
    rec.stop(); await done; await ac.close();
    await fetch('/upload',{method:'POST',headers:{'X-Video-Mime':mime},body:new Blob(chunks,{type:mime})});
    window.__STATUS__='DONE';
  }catch(e){ window.__STATUS__='ERR:'+String(e); }
})();
</script></body></html>`;

run().catch(err => { console.error(err); process.exit(1); });
