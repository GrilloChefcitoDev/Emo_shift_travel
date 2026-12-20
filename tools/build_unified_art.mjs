/* ============================================================
   EMO-SHIFT TRAVEL — COMPILADOR DE ARTE UNIFICADO (ESTÁNDAR NARA v2)
   ------------------------------------------------------------
   Eleva y armoniza a todos los NPCs y retratos al estándar visual
   Terraria x Voxel 2D aprobado para Nara v2:
     • 7 NPCs en spritesheets 128x64 (2 frames idle 64x64, root=32,58)
       con estaturas relativas coherentes frente a Nara (46px),
       contorno limpio #141824 y biselado superior-izquierdo cálido.
     • 8 retratos expresivos 96x96 de Nara derivados de nara_portrait.png:
       neutral, alegre, triste, enfadado, asustado, sorprendido,
       determinado, confundido.
     • 7 retratos 96x96 de NPCs + 4 retratos 96x96 de Bosses.
     • Hoja de verificación visual comparando Nara v2 junto a todo el reparto.
   ============================================================ */
import fs from 'fs';
import path from 'path';
import http from 'http';
import { spawn } from 'child_process';

const ROOT = process.cwd();
const NPC_OUT = path.join(ROOT, 'assets', 'char', 'npcs_v2');
const PORT_OUT = path.join(ROOT, 'assets', 'portraits');
const DOC_SHOTS = path.join(ROOT, 'docs', 'art_unification', 'screenshots');
fs.mkdirSync(NPC_OUT, { recursive: true });
fs.mkdirSync(PORT_OUT, { recursive: true });
fs.mkdirSync(DOC_SHOTS, { recursive: true });

const HTML = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Unified Art Baker</title></head>
<body style="background:#0d141d;color:#f5ebd6;font-family:monospace;">
<pre id="log">Starting...</pre>
<script>
const CELL = 64, ROOT_X = 32, FOOT_Y = 58;

function loadImg(url) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => res(img);
    img.onerror = () => rej(new Error('Failed ' + url));
    img.src = url;
  });
}

function getBBox(d, W, H) {
  let minX = W, minY = H, maxX = -1, maxY = -1;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (d[(y * W + x) * 4 + 3] > 120) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  return maxX < minX ? null : { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1, maxX, maxY };
}

// Aplica el acabado Terraria x Voxel 2D de Nara v2:
// 1) Contorno exterior nítido #141824 (1px)
// 2) Bisel cálido superior-izquierdo en bordes iluminados
// 3) Profundidad fría inferior-derecha
// 4) Corrección tonal armónica a la paleta cálido-pizarra de Nara v2
function applyNaraV2Finish(canvas, warmTint = 0.08) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const W = canvas.width, H = canvas.height;
  const img = ctx.getImageData(0, 0, W, H);
  const src = new Uint8ClampedArray(img.data);
  const d = img.data;

  const isOpaque = (x, y) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return false;
    return src[(y * W + x) * 4 + 3] > 128;
  };

  // Paso 1: limpieza de alpha binario + ligera armonización tonal + biselado 2D-Voxel
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (src[i + 3] <= 128) { d[i + 3] = 0; continue; }
      let r = src[i], g = src[i + 1], b = src[i + 2];
      const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

      // Normalizar negros/contornos al carbón maestro #141824
      if (luma < 0.14) {
        d[i] = 20; d[i + 1] = 24; d[i + 2] = 36; d[i + 3] = 255;
        continue;
      }

      const openTop = !isOpaque(x, y - 1);
      const openLeft = !isOpaque(x - 1, y);
      const openBot = !isOpaque(x, y + 1);
      const openRight = !isOpaque(x + 1, y);
      const isEdge = openTop || openLeft || openBot || openRight;

      // Suave armonización hacia la luz cálida-pizarra de Nara
      r = Math.min(255, Math.round(r * (1 - warmTint) + 235 * warmTint * luma));
      g = Math.min(255, Math.round(g * (1 - warmTint) + 215 * warmTint * luma));
      b = Math.min(255, Math.round(b * (1 - warmTint) + 195 * warmTint * luma));

      // Bisel superior-izquierdo cálido (1px interior bajo el contorno superior)
      if ((openTop || openLeft) && !openBot && luma > 0.22) {
        r = Math.min(255, r + 18);
        g = Math.min(255, g + 14);
        b = Math.min(255, b + 6);
      } else if ((openBot || openRight) && !openTop && luma > 0.22) {
        // Sombra fría inferior-derecha (hue-shifted hacia índigo)
        r = Math.max(20, r - 18);
        g = Math.max(24, g - 14);
        b = Math.max(36, b - 4);
      }

      d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255;
    }
  }

  // Paso 2: garantizar contorno exterior limpio #141824 en el borde del sprite
  const post = new Uint8ClampedArray(d);
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = (y * W + x) * 4;
      if (post[i + 3] > 0) continue;
      const adj = (post[((y - 1) * W + x) * 4 + 3] > 0) ||
                  (post[((y + 1) * W + x) * 4 + 3] > 0) ||
                  (post[(y * W + x - 1) * 4 + 3] > 0) ||
                  (post[(y * W + x + 1) * 4 + 3] > 0);
      if (adj) {
        // Solo agregar contorno donde no exista ya borde oscuro adyacente muy grueso
        let hasDarkNeighbor = false;
        for (const [dx, dy] of [[0,-1],[0,1],[-1,0],[1,0]]) {
          const ni = ((y + dy) * W + (x + dx)) * 4;
          if (post[ni + 3] > 0 && (post[ni] + post[ni+1] + post[ni+2]) < 110) hasDarkNeighbor = true;
        }
        if (!hasDarkNeighbor) {
          d[i] = 20; d[i + 1] = 24; d[i + 2] = 36; d[i + 3] = 255;
        }
      }
    }
  }

  ctx.putImageData(img, 0, 0);
}

// Construye spritesheet 128x64 (2 frames idle 64x64) de un NPC alineado exactamente a Nara v2
function bakeNPC64(srcImg, targetH, secondFrameImg = null) {
  const sc = document.createElement('canvas');
  sc.width = srcImg.width; sc.height = srcImg.height;
  const sctx = sc.getContext('2d', { willReadFrequently: true });
  sctx.imageSmoothingEnabled = false;
  sctx.drawImage(srcImg, 0, 0);
  const bb = getBBox(sctx.getImageData(0, 0, sc.width, sc.height).data, sc.width, sc.height);

  function renderFrame(imgObj, breatheLift) {
    const f = document.createElement('canvas');
    f.width = CELL; f.height = CELL;
    const fctx = f.getContext('2d', { willReadFrequently: true });
    fctx.imageSmoothingEnabled = false;
    const tmp = document.createElement('canvas');
    tmp.width = imgObj.width; tmp.height = imgObj.height;
    const tctx = tmp.getContext('2d', { willReadFrequently: true });
    tctx.drawImage(imgObj, 0, 0);
    const fbb = getBBox(tctx.getImageData(0, 0, tmp.width, tmp.height).data, tmp.width, tmp.height) || bb;
    const scale = targetH / fbb.h;
    const dw = Math.round(fbb.w * scale);
    const dh = Math.round(fbb.h * scale);
    const dx = Math.round(ROOT_X - dw / 2);
    const dy = Math.round(FOOT_Y - dh);

    if (breatheLift) {
      // Respiración viva: la mitad superior sube 1px manteniendo pies firmes en FOOT_Y=58
      const split = Math.round(dh * 0.56);
      fctx.drawImage(tmp, fbb.x, fbb.y + Math.round(fbb.h * 0.56), fbb.w, fbb.h - Math.round(fbb.h * 0.56), dx, dy + split, dw, dh - split);
      fctx.drawImage(tmp, fbb.x, fbb.y, fbb.w, Math.round(fbb.h * 0.58), dx, dy - 1, dw, split + 1);
    } else {
      fctx.drawImage(tmp, fbb.x, fbb.y, fbb.w, fbb.h, dx, dy, dw, dh);
    }
    applyNaraV2Finish(f, 0.08);
    return f;
  }

  const f0 = renderFrame(srcImg, false);
  const f1 = secondFrameImg ? renderFrame(secondFrameImg, false) : renderFrame(srcImg, true);

  const sheet = document.createElement('canvas');
  sheet.width = CELL * 2; sheet.height = CELL;
  const ctx = sheet.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(f0, 0, 0);
  ctx.drawImage(f1, CELL, 0);
  return { sheet, f0 };
}

// Genera los 8 retratos expresivos 96x96 de Nara directamente desde nara_portrait.png
function buildNaraExpressions(portraitImg) {
  const expressions = ['neutral','alegre','triste','enfadado','asustado','sorprendido','determinado','confundido'];
  const out = {};

  // Detectar la región real de piel del rostro dentro del retrato 96x96
  const base = document.createElement('canvas');
  base.width = 96; base.height = 96;
  const bctx = base.getContext('2d', { willReadFrequently: true });
  bctx.imageSmoothingEnabled = false;
  bctx.drawImage(portraitImg, 0, 0, 96, 96);

  for (const exp of expressions) {
    const cv = document.createElement('canvas');
    cv.width = 96; cv.height = 96;
    const c = cv.getContext('2d', { willReadFrequently: true });
    c.imageSmoothingEnabled = false;

    // Fondo de retrato unificado (placa pizarra biselada con acento sutil por expresión)
    const bgMap = {
      neutral:     ['#141f2c', '#203144', '#e6c273'],
      alegre:      ['#1b231d', '#293728', '#e8dc8e'],
      triste:      ['#12202b', '#1b3140', '#86c5be'],
      enfadado:    ['#26181c', '#3a2226', '#e88264'],
      asustado:    ['#1c192b', '#2c2642', '#b8a6d6'],
      sorprendido: ['#1c2230', '#2b354a', '#f2d98a'],
      determinado: ['#221c22', '#332830', '#e6986c'],
      confundido:  ['#18202c', '#263244', '#b8c4d4'],
    };
    const pal = bgMap[exp] || bgMap.neutral;
    c.fillStyle = pal[0]; c.fillRect(0, 0, 96, 96);
    c.fillStyle = pal[1]; c.fillRect(4, 4, 88, 88);
    // Franja superior de luz ambiental discreta (pixel art plano, sin blur)
    c.fillStyle = pal[2]; c.globalAlpha = 0.14; c.fillRect(4, 4, 88, 22); c.globalAlpha = 1;

    // Dibujar retrato maestro de Nara (con leve tinte de atmósfera si es miedo/calma/ira)
    c.drawImage(base, 0, 2, 96, 94);

    // Coordenadas exactas verificadas en nara_portrait.png (96x96):
    // Ojo izq ≈ (29..36, 41..47), Ojo der ≈ (44..51, 41..47), Cejas y=35..38, Boca x=36..43, y=54..58
    if (exp === 'alegre') {
      // Mejillas rosadas cálidas + sonrisa radiante + destello dorado
      c.fillStyle = '#e88b7a'; c.globalAlpha = 0.42;
      c.fillRect(26, 49, 6, 3); c.fillRect(48, 49, 6, 3);
      c.globalAlpha = 1;
      c.fillStyle = '#f5d2b0'; c.fillRect(36, 54, 9, 5);
      c.fillStyle = '#8f463c'; c.fillRect(37, 55, 7, 2); c.fillRect(38, 57, 5, 1);
      c.fillStyle = '#f5a694'; c.fillRect(39, 56, 3, 1);
      c.fillStyle = '#f8e6a8'; c.fillRect(76, 14, 4, 1); c.fillRect(77, 13, 2, 3);
    } else if (exp === 'triste') {
      // Cejas caídas al exterior + lágrima aguamarina bajo el ojo + boca entristecida
      c.fillStyle = '#5c2f24';
      c.fillRect(28, 37, 4, 2); c.fillRect(32, 36, 4, 2);
      c.fillRect(45, 36, 4, 2); c.fillRect(49, 37, 4, 2);
      c.fillStyle = '#8ad6d0'; c.fillRect(30, 48, 2, 3); c.fillRect(49, 48, 2, 2);
      c.fillStyle = '#f5d2b0'; c.fillRect(36, 54, 9, 5);
      c.fillStyle = '#9c5c4e'; c.fillRect(38, 56, 5, 1); c.fillRect(37, 57, 1, 1); c.fillRect(43, 57, 1, 1);
    } else if (exp === 'enfadado' || exp === 'determinado') {
      // Cejas decididas inclinadas hacia el entrecejo + gesto firme
      c.fillStyle = '#4f241c';
      c.fillRect(28, 36, 4, 2); c.fillRect(32, 37, 4, 2); c.fillRect(36, 38, 2, 2);
      c.fillRect(43, 38, 2, 2); c.fillRect(45, 37, 4, 2); c.fillRect(49, 36, 4, 2);
      c.fillStyle = '#f5d2b0'; c.fillRect(36, 54, 9, 5);
      c.fillStyle = '#7d3a34'; c.fillRect(37, 56, 6, exp === 'enfadado' ? 2 : 1);
      if (exp === 'enfadado') {
        c.fillStyle = '#e87858'; c.fillRect(74, 15, 3, 2); c.fillRect(78, 12, 2, 3);
      }
    } else if (exp === 'asustado') {
      // Cejas tensas alzadas + gota fría en sien + boca pequeña tensa
      c.fillStyle = '#522922';
      c.fillRect(28, 34, 7, 2); c.fillRect(45, 34, 7, 2);
      c.fillStyle = '#9ecae0'; c.fillRect(66, 28, 2, 5); c.fillRect(65, 31, 4, 2);
      c.fillStyle = '#f5d2b0'; c.fillRect(36, 54, 9, 5);
      c.fillStyle = '#7d3f3c'; c.fillRect(38, 55, 4, 3);
      c.fillStyle = '#d4867c'; c.fillRect(39, 56, 2, 1);
    } else if (exp === 'sorprendido') {
      // Cejas muy alzadas + boca en O + exclamación pixel-art
      c.fillStyle = '#522922';
      c.fillRect(28, 33, 7, 2); c.fillRect(45, 33, 7, 2);
      c.fillStyle = '#f5d2b0'; c.fillRect(36, 54, 9, 6);
      c.fillStyle = '#7d3f3c'; c.fillRect(38, 54, 4, 4);
      c.fillStyle = '#e8968a'; c.fillRect(39, 55, 2, 2);
      c.fillStyle = '#f7e5a8'; c.fillRect(76, 13, 2, 6); c.fillRect(76, 21, 2, 2);
    } else if (exp === 'confundido') {
      // Ceja asimétrica + boca pensativa + interrogación pixel-art
      c.fillStyle = '#522922';
      c.fillRect(28, 34, 7, 2); c.fillRect(45, 37, 7, 2);
      c.fillStyle = '#f5d2b0'; c.fillRect(36, 54, 9, 5);
      c.fillStyle = '#8f4f45'; c.fillRect(37, 56, 3, 1); c.fillRect(40, 55, 3, 1);
      c.fillStyle = '#d8c8a8'; c.fillRect(75, 13, 4, 2); c.fillRect(77, 15, 2, 2); c.fillRect(75, 17, 2, 2); c.fillRect(75, 21, 2, 2);
    }

    // Marco biselado de latón y pizarra con remaches en las 4 esquinas
    drawPortraitFrame(c, pal[2]);
    out[exp] = cv;
  }
  return out;
}

function drawPortraitFrame(c, accentHex) {
  c.fillStyle = '#141824';
  c.fillRect(0, 0, 96, 3); c.fillRect(0, 93, 96, 3);
  c.fillRect(0, 0, 3, 96); c.fillRect(93, 0, 3, 96);
  c.fillStyle = accentHex || '#e6c273';
  c.fillRect(2, 2, 92, 2); c.fillRect(2, 92, 92, 2);
  c.fillRect(2, 2, 2, 92); c.fillRect(92, 2, 2, 92);
  // Remaches biselados en las 4 esquinas
  for (const [rx, ry] of [[3,3],[89,3],[3,89],[89,89]]) {
    c.fillStyle = '#141824'; c.fillRect(rx, ry, 4, 4);
    c.fillStyle = '#f7e5a8'; c.fillRect(rx + 1, ry + 1, 2, 2);
  }
}

// Crea retrato 96x96 en primer plano (busto) a partir de un sprite 64x64 o de jefe
function buildCharacterPortrait(spriteCanvas, accentHex, bgA, bgB, isBoss = false) {
  const cv = document.createElement('canvas');
  cv.width = 96; cv.height = 96;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;
  c.fillStyle = bgA; c.fillRect(0, 0, 96, 96);
  c.fillStyle = bgB; c.fillRect(4, 4, 88, 88);
  c.fillStyle = accentHex; c.globalAlpha = 0.14; c.fillRect(4, 4, 88, 24); c.globalAlpha = 1;

  const sctx = spriteCanvas.getContext('2d', { willReadFrequently: true });
  const bb = getBBox(sctx.getImageData(0, 0, spriteCanvas.width, spriteCanvas.height).data, spriteCanvas.width, spriteCanvas.height);
  if (bb) {
    if (isBoss) {
      const sc = Math.min(80 / bb.w, 80 / bb.h);
      const dw = Math.round(bb.w * sc), dh = Math.round(bb.h * sc);
      c.drawImage(spriteCanvas, bb.x, bb.y, bb.w, bb.h, Math.round((96 - dw) / 2), Math.round((96 - dh) / 2), dw, dh);
    } else {
      // Encuadre busto (65% superior del personaje escalado con nitidez pixel-art)
      const cropH = Math.max(12, Math.round(bb.h * 0.66));
      const sc = Math.min(78 / bb.w, 84 / cropH);
      const dw = Math.round(bb.w * sc), dh = Math.round(cropH * sc);
      c.drawImage(spriteCanvas, bb.x, bb.y, bb.w, cropH, Math.round((96 - dw) / 2), 93 - dh, dw, dh);
    }
  }
  drawPortraitFrame(c, accentHex);
  return cv;
}

async function run() {
  const log = m => { document.getElementById('log').textContent += '\\n' + m; };
  try {
    const [naraSheet, naraPort, tomas0, tomas1, relojero, lira, maquinista, carmen, mateo, beto,
           bMenor, bGuard, bEspejo, bFinal] = await Promise.all([
      loadImg('/a/char/nara_v2/nara_master_sheet.png'),
      loadImg('/a/char/nara_v2/nara_portrait.png'),
      loadImg('/a/char/brother/idle_east_00.png'),
      loadImg('/a/char/brother/idle_east_01.png'),
      loadImg('/a/char/npcs/relojero_east.png'),
      loadImg('/a/char/npcs/lira_east.png'),
      loadImg('/a/char/npcs/maquinista_east.png'),
      loadImg('/a/char/npcs/carmen_east.png'),
      loadImg('/a/char/npcs/mateo_east.png'),
      loadImg('/a/char/npcs/beto_east.png'),
      loadImg('/a/bosses/eco-menor/idle/frame_00.png'),
      loadImg('/a/bosses/guardian/idle/frame_00.png'),
      loadImg('/a/bosses/espejo/espejo_roto.png'),
      loadImg('/a/bosses/la-voz-original/idle/frame_00.png'),
    ]);

    const npcSpecs = [
      { id:'tomas',      img:tomas0, img2:tomas1, h:50, acc:'#7ec4cf', bgA:'#13202a', bgB:'#1e3240' },
      { id:'relojero',   img:relojero, h:51,      acc:'#e6c273', bgA:'#1e1b18', bgB:'#2e2822' },
      { id:'lira',       img:lira,     h:43,      acc:'#b8a6d6', bgA:'#1a1828', bgB:'#28243c' },
      { id:'maquinista', img:maquinista, h:53,    acc:'#d8765c', bgA:'#1c181d', bgB:'#2c242c' },
      { id:'carmen',     img:carmen,   h:49,      acc:'#e2b87a', bgA:'#1e1d1c', bgB:'#2e2b28' },
      { id:'mateo',      img:mateo,    h:45,      acc:'#d8765c', bgA:'#1d1c24', bgB:'#2d2a36' },
      { id:'beto',       img:beto,     h:50,      acc:'#6eb5a8', bgA:'#142026', bgB:'#20323a' },
    ];

    const npcSheets = {};
    const npcFirstFrames = {};
    const portraits = {};

    for (const sp of npcSpecs) {
      const { sheet, f0 } = bakeNPC64(sp.img, sp.h, sp.img2 || null);
      npcSheets[sp.id] = sheet.toDataURL('image/png');
      npcFirstFrames[sp.id] = f0;
      const port = buildCharacterPortrait(f0, sp.acc, sp.bgA, sp.bgB, false);
      portraits['npc_' + sp.id] = port.toDataURL('image/png');
    }

    // 8 expresiones de Nara
    const naraExps = buildNaraExpressions(naraPort);
    for (const [exp, cv] of Object.entries(naraExps)) {
      portraits['nara_' + exp] = cv.toDataURL('image/png');
    }

    // 4 retratos de Bosses
    const bossSpecs = [
      { id:'menor',    img:bMenor,  acc:'#d8765c', bgA:'#201418', bgB:'#321e24' },
      { id:'guardian', img:bGuard,  acc:'#62a8a0', bgA:'#121e24', bgB:'#1c3038' },
      { id:'espejo',   img:bEspejo, acc:'#b8a6d6', bgA:'#181626', bgB:'#27233b' },
      { id:'final',    img:bFinal,  acc:'#e6c273', bgA:'#1e1c1a', bgB:'#302b24' },
    ];
    for (const bs of bossSpecs) {
      const tmp = document.createElement('canvas');
      tmp.width = bs.img.width; tmp.height = bs.img.height;
      const tctx = tmp.getContext('2d');
      tctx.imageSmoothingEnabled = false;
      tctx.drawImage(bs.img, 0, 0);
      applyNaraV2Finish(tmp, 0.06);
      const port = buildCharacterPortrait(tmp, bs.acc, bs.bgA, bs.bgB, true);
      portraits['boss_' + bs.id] = port.toDataURL('image/png');
    }

    // Hoja QA de comparación: Fila 1 = Nara v2 + 7 NPCs 64x64 sobre la MISMA línea de suelo (2x)
    // Fila 2 = 8 Expresiones de Nara | Fila 3 = 7 NPCs + 4 Jefes Retratos
    const qa = document.createElement('canvas');
    qa.width = 1080; qa.height = 460;
    const q = qa.getContext('2d');
    q.imageSmoothingEnabled = false;
    q.fillStyle = '#0d141d'; q.fillRect(0, 0, qa.width, qa.height);
    q.fillStyle = '#182534'; q.fillRect(10, 12, 1060, 148);
    q.fillStyle = '#536c80'; q.fillRect(10, 12 + FOOT_Y * 2, 1060, 2);

    // Nara v2 maestra en la posición 0
    q.drawImage(naraSheet, 0, 0, 64, 64, 16, 12, 128, 128);
    q.fillStyle = '#e6c273'; q.font = 'bold 11px monospace';
    q.fillText('NARA (MAESTRA)', 34, 152);

    npcSpecs.forEach((sp, i) => {
      const x = 148 + i * 130;
      q.drawImage(npcFirstFrames[sp.id], x, 12, 128, 128);
      q.fillStyle = '#f5ebd6';
      q.fillText(sp.id.toUpperCase(), x + 36, 152);
    });

    // Fila 2: 8 expresiones de Nara
    let exIdx = 0;
    for (const [exp, cv] of Object.entries(naraExps)) {
      const x = 16 + exIdx * 130;
      q.drawImage(cv, x, 178, 96, 96);
      q.fillStyle = '#d8c8a8';
      q.fillText('nara_' + exp, x + 6, 288);
      exIdx++;
    }

    // Fila 3: 7 NPC + 4 Boss portraits (84x84)
    const castKeys = ['npc_tomas','npc_relojero','npc_lira','npc_maquinista','npc_carmen','npc_mateo','npc_beto','boss_menor','boss_guardian','boss_espejo','boss_final'];
    for (let i = 0; i < castKeys.length; i++) {
      const img = await loadImg(portraits[castKeys[i]]);
      const x = 14 + i * 96;
      q.drawImage(img, x, 312, 84, 84);
      q.fillStyle = '#c4d2de'; q.font = '9px monospace';
      q.fillText(castKeys[i].replace(/^(npc_|boss_)/, ''), x + 4, 410);
    }

    await fetch('/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ npcSheets, portraits, qaPng: qa.toDataURL('image/png') }),
    });
    log('UNIFIED_ART_OK');
  } catch (e) {
    log('ERR: ' + e.stack);
  }
}
run();
</script></body></html>`;

function savePng(dataUrl, dest) {
  fs.writeFileSync(dest, Buffer.from(dataUrl.replace(/^data:image\/png;base64,/, ''), 'base64'));
}

let done = false;
const srv = http.createServer((req, res) => {
  if (req.url === '/') { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(HTML); return; }
  if (req.url.startsWith('/a/')) {
    const fp = path.join(ROOT, 'assets', req.url.slice(3));
    if (fs.existsSync(fp)) { res.writeHead(200, { 'Content-Type': 'image/png' }); fs.createReadStream(fp).pipe(res); return; }
  }
  if (req.url === '/save' && req.method === 'POST') {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', () => {
      const data = JSON.parse(body);
      for (const [id, u] of Object.entries(data.npcSheets)) savePng(u, path.join(NPC_OUT, `${id}.png`));
      for (const [id, u] of Object.entries(data.portraits)) savePng(u, path.join(PORT_OUT, `${id}.png`));
      savePng(data.qaPng, path.join(DOC_SHOTS, 'qa_unified_cast_and_portraits.png'));
      console.log('UNIFIED_BAKE_OK npcs=' + Object.keys(data.npcSheets).length + ' portraits=' + Object.keys(data.portraits).length);
      res.writeHead(200); res.end('ok');
      done = true;
      setTimeout(() => { srv.close(); process.exit(0); }, 250);
    });
    return;
  }
  res.writeHead(404); res.end('404');
});

srv.listen(0, '127.0.0.1', () => {
  const port = srv.address().port;
  const child = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--virtual-time-budget=12000',
    `http://127.0.0.1:${port}/`,
  ], { stdio: 'ignore' });
  setTimeout(() => { if (!done) { try { child.kill(); } catch {} console.error('TIMEOUT'); process.exit(1); } }, 20000);
});
