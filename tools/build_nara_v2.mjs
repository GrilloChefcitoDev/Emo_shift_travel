/* ============================================================
   EMO-SHIFT TRAVEL — PIPELINE DE PRODUCCIÓN DE NARA v2
   ------------------------------------------------------------
   Extrae, normaliza, cuantiza y compila:
     1. Spritesheet maestro 64x64 de Nara (17 estados / 28 frames)
        con línea de suelo fija (root = 32, 58) y escala de cabeza
        100% uniforme entre todas las animaciones.
     2. Detección automática de anclajes anatómicos por frame
        (root, feet, pelvis, waist, torso, back, neck, head,
        handBack, handFront) guardados en nara_atlas.json.
     3. Extracción limpia de los 6 accesorios pixel-art reales
        desde nara_concept_sheet.jpg (cap, beanie, flower, crown,
        halo, backpack) + 5 objetos de gameplay (cassette, potion,
        shield, lantern, note) en la misma escala y estilo.
     4. Retrato pixel-art de alta resolución para cinemáticas/UI.
     5. Hoja de verificación visual con cruces de anclaje y
        combinaciones reales de accesorios equipados.
   ============================================================ */
import fs from 'fs';
import path from 'path';
import http from 'http';
import { spawn } from 'child_process';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'assets', 'char', 'nara_v2');
const ACC_OUT_DIR = path.join(OUT_DIR, 'accessories');
const OBJ_OUT_DIR = path.join(OUT_DIR, 'objects');
const DOC_IMG_DIR = path.join(ROOT, 'docs', 'character_rework', 'screenshots');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(ACC_OUT_DIR, { recursive: true });
fs.mkdirSync(OBJ_OUT_DIR, { recursive: true });
fs.mkdirSync(DOC_IMG_DIR, { recursive: true });

const BRAIN = 'C:\\Users\\jeiro\\.gemini\\antigravity\\brain\\3ecd71fa-1ac4-4d61-85f5-10c2ff89d2b2';
const SRC_FILES = {
  locomotion: path.join(BRAIN, 'nara_sprite_sheet_v2_1797752471082.jpg'),
  action:     path.join(BRAIN, 'nara_action_spritesheet_1797752445143.jpg'),
  concept:    path.join(BRAIN, 'nara_character_reference_sheet_v2_1797752369295.jpg'),
  equipment:  path.join(BRAIN, 'nara_equipment_spritesheet_1797752510652.jpg'),
};
const ICON_OUT_DIR = path.join(OUT_DIR, 'icons');
fs.mkdirSync(ICON_OUT_DIR, { recursive: true });

const HTML_RUNNER = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Nara v2 Sprite Baker</title></head>
<body style="background:#101822;color:#eee;font-family:monospace;">
<pre id="log">Starting...</pre>
<script>
const CELL = 64;
const ROOT_X = 32;
const FOOT_Y = 58;
const TARGET_STAND_H = 46; // Nara standing height inside 64x64 cell

function loadImg(url) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => res(img);
    img.onerror = e => rej(new Error('Failed ' + url));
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

// Flood-fill chroma key removal from borders (handles both magenta #FF00FF and dark slate #101822)
function chromaKeyBFS(imgData, mode) {
  const { width: W, height: H, data: d } = imgData;
  const vis = new Uint8Array(W * H);
  const bg = new Uint8Array(W * H);

  function isBgColor(r, g, b) {
    if (mode === 'magenta') {
      // Magenta background + JPEG pink fringe
      return (r > 145 && b > 145 && g < 125 && (r + b) - 2 * g > 130);
    }
    if (mode === 'slate') {
      // #101822 / #111b26 dark slate background of concept sheet
      const dr = Math.abs(r - 17), dg = Math.abs(g - 26), db = Math.abs(b - 36);
      return (dr + dg + db) < 42 && r < 45 && g < 55 && b < 68;
    }
    return false;
  }

  const q = new Int32Array(W * H);
  let head = 0, tail = 0;
  function push(x, y) {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const idx = y * W + x;
    if (vis[idx]) return;
    const o = idx * 4;
    if (!isBgColor(d[o], d[o+1], d[o+2])) return;
    vis[idx] = 1;
    bg[idx] = 1;
    q[tail++] = idx;
  }

  for (let x = 0; x < W; x++) { push(x, 0); push(x, H - 1); }
  for (let y = 0; y < H; y++) { push(0, y); push(W - 1, y); }

  while (head < tail) {
    const idx = q[head++];
    const x = idx % W, y = (idx / W) | 0;
    push(x - 1, y); push(x + 1, y); push(x, y - 1); push(x, y + 1);
  }

  // Also clear enclosed magenta pockets (e.g. between legs/arms!)
  if (mode === 'magenta') {
    for (let i = 0; i < W * H; i++) {
      if (bg[i]) continue;
      const o = i * 4;
      const r = d[o], g = d[o+1], b = d[o+2];
      if (r > 180 && b > 180 && g < 95 && (r + b) - 2 * g > 210) {
        bg[i] = 1;
      }
    }
  }

  // Apply transparency
  for (let i = 0; i < W * H; i++) {
    if (bg[i]) d[i * 4 + 3] = 0;
  }

  // Decontaminate 1-2px border fringe pixels adjacent to transparent background
  for (let pass = 0; pass < 2; pass++) {
    const toErase = [];
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const idx = y * W + x;
        const o = idx * 4;
        if (d[o + 3] === 0) continue;
        const adjBg = (d[(idx - 1)*4 + 3] === 0) || (d[(idx + 1)*4 + 3] === 0) ||
                      (d[(idx - W)*4 + 3] === 0) || (d[(idx + W)*4 + 3] === 0);
        if (!adjBg) continue;
        const r = d[o], g = d[o+1], b = d[o+2];
        if (mode === 'magenta') {
          const magentaExcess = (r + b) * 0.5 - g;
          if (magentaExcess > 48 && r > 90 && b > 90) {
            toErase.push(idx);
          } else if (magentaExcess > 24 && b > g + 18) {
            // Convert purplish magenta bleed on dark outlines back to clean charcoal #141824
            d[o] = 20; d[o+1] = 24; d[o+2] = 36;
          }
        } else if (mode === 'slate') {
          if (r < 34 && g < 44 && b < 56 && Math.abs(b - r) > 4) {
            toErase.push(idx);
          }
        }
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
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX) return null;
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1, maxX, maxY };
}

// Compute weighted horizontal centroid of the torso/head (upper 70% of sprite) so waving arms/scarf don't shift rootX
function getCoreCenterX(imgData, bb) {
  const { width: W, data: d } = imgData;
  const yStart = bb.y;
  const yEnd = bb.y + Math.floor(bb.h * 0.72);
  let sumX = 0, cnt = 0;
  for (let y = yStart; y < yEnd; y++) {
    for (let x = bb.x; x <= bb.maxX; x++) {
      const o = (y * W + x) * 4;
      if (d[o + 3] > 128) {
        // Weight skin & teal coat & dark hair core more heavily than trailing scarf
        const r = d[o], g = d[o+1], b = d[o+2];
        const isScarfRed = (r > 155 && r > g * 1.35 && r > b * 1.4 && x < bb.x + bb.w * 0.35);
        const w = isScarfRed ? 0.15 : 1.0;
        sumX += x * w;
        cnt += w;
      }
    }
  }
  return cnt > 0 ? sumX / cnt : (bb.x + bb.w * 0.5);
}

// Crisp nearest-neighbor downscale with pixel-art majority/outline-preserving sampling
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

  // Map output (ox, oy) -> source (sx, sy) anchored at (ROOT_X, targetFootY) <-> (coreCX, bb.maxY)
  for (let oy = 0; oy < CELL; oy++) {
    for (let ox = 0; ox < CELL; ox++) {
      const sx = coreCX + (ox - (ROOT_X + dxShift)) / uniformScale;
      const sy = bb.maxY + (oy - (targetFootY + dyShift)) / uniformScale;
      const ix = Math.round(sx);
      const iy = Math.round(sy);
      if (ix < bb.x - 1 || ix > bb.maxX + 1 || iy < bb.y - 1 || iy > bb.maxY + 1) continue;
      if (ix < 0 || iy < 0 || ix >= SW || iy >= SH) continue;

      // 3x3 micro-sample within pixel footprint to preserve crisp dark outlines and vibrant highlights without blur
      const rad = Math.max(0, Math.floor(0.42 / uniformScale));
      let opaque = 0, total = 0;
      let bestR = 0, bestG = 0, bestB = 0;
      let sumR = 0, sumG = 0, sumB = 0;
      let darkCnt = 0;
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
          // Preserve crisp dark outline pixel directly
          od[oi] = srcD[cIdx]; od[oi+1] = srcD[cIdx+1]; od[oi+2] = srcD[cIdx+2]; od[oi+3] = 255;
        } else if (darkCnt >= opaque * 0.55 && opaque > 0) {
          od[oi] = 22; od[oi+1] = 26; od[oi+2] = 38; od[oi+3] = 255;
        } else if (centerAlpha > 140) {
          // Sharp nearest color from center (keeps crisp pixel art palette!)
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

  // Final cleanup: remove isolated 1px orphan noise speckles and enforce clean dark border where magenta bled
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
      // Strip residual pink tint on outer pixels
      const r = copy[i], g = copy[i+1], b = copy[i+2];
      if (neigh < 4 && (r + b) * 0.5 - g > 38 && b > 100) {
        od[i] = 20; od[i+1] = 24; od[i+2] = 36;
      }
    }
  }

  octx.putImageData(outImg, 0, 0);
  return out;
}

// Automatically detect exact anatomical anchors from the baked 64x64 pixel-art frame!
function detectAnchors(cellCanvas, poseName) {
  const ctx = cellCanvas.getContext('2d', { willReadFrequently: true });
  const img = ctx.getImageData(0, 0, CELL, CELL);
  const d = img.data;
  const bb = getBBox(img);
  if (!bb) return null;

  // 1) Head crown & center: scan top 34% of sprite bounding box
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

      // Top hair crown (first 6 rows of head)
      if (y <= headTop + 6) {
        crownSumX += x; crownCnt++;
      }
      // Skin pixels (peach tones)
      const isSkin = (r > 195 && g > 140 && b > 100 && r > g && g > b && (r - b) > 35 && (r - b) < 115);
      if (isSkin) {
        // Face is near horizontal center in upper head zone; raised hands are far left/right!
        const nearFaceX = Math.abs(x - ROOT_X) <= 8;
        if (y <= headBot + 2 && nearFaceX) {
          faceSumX += x; faceSumY += y; faceCnt++;
        } else if (y >= bb.y + 4 && y < bb.maxY - 6 && (y > headBot + 2 || Math.abs(x - ROOT_X) > 9)) {
          handCandidates.push({ x, y });
        }
      }
      // Coral scarf (neck band)
      const isScarf = (r > 150 && g > 55 && g < 130 && b > 45 && b < 115 && r > g * 1.45 && y >= headBot - 4 && y <= bb.y + bb.h * 0.54);
      if (isScarf && x > bb.x + bb.w * 0.22) {
        scarfSumX += x; scarfSumY += y; scarfCnt++;
      }
      // Slate-teal jacket torso
      const isTeal = (b > r + 8 && g > r + 4 && b > 55 && y >= headBot - 2 && y <= bb.y + bb.h * 0.74);
      if (isTeal) {
        coatSumX += x; coatSumY += y; coatCnt++;
        if (x < coatMinX) coatMinX = x;
        if (x > coatMaxX) coatMaxX = x;
      }
    }
  }

  const headX = Math.round(faceCnt > 6 ? (faceSumX / faceCnt) - 1.5 : (crownCnt > 0 ? crownSumX / crownCnt : ROOT_X));
  const headY = Math.round(headTop + 3);
  const neckX = Math.round(scarfCnt > 4 ? scarfSumX / scarfCnt : headX);
  const neckY = Math.round(scarfCnt > 4 ? scarfSumY / scarfCnt : headTop + 17);
  const torsoX = Math.round(coatCnt > 6 ? coatSumX / coatCnt : neckX);
  const torsoY = Math.round(coatCnt > 6 ? coatSumY / coatCnt : neckY + 7);
  const backX = Math.round(coatCnt > 6 ? Math.max(bb.x + 2, coatMinX + 1) : torsoX - 6);
  const backY = Math.round(torsoY);
  const pelvisX = Math.round(torsoX);
  const pelvisY = Math.round(torsoY + 7);
  const waistX = Math.round(torsoX - 2);
  const waistY = Math.round(torsoY + 5);

  // Separate front hand (rightmost skin cluster) and back hand (leftmost)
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

  // Slight pose-aware head tilt in radians
  let headRot = 0;
  if (poseName.startsWith('dash')) headRot = 0.14;
  else if (poseName.startsWith('brake')) headRot = -0.09;
  else if (poseName.startsWith('hurt')) headRot = -0.16;
  else if (poseName.startsWith('lookup')) headRot = -0.10;
  else if (poseName.startsWith('crouch')) headRot = 0.08;

  return {
    bbox: bb,
    root:      { x: ROOT_X, y: FOOT_Y },
    feet:      { x: ROOT_X, y: bb.maxY },
    pelvis:    { x: pelvisX, y: pelvisY },
    waist:     { x: waistX, y: waistY },
    torso:     { x: torsoX, y: torsoY },
    back:      { x: backX, y: backY, rot: headRot * 0.5 },
    neck:      { x: neckX, y: neckY },
    head:      { x: headX, y: headY, rot: headRot },
    handBack:  handBack,
    handFront: handFront,
  };
}

// Create derived narrative/combat frames directly in crisp 64x64 pixel space (no blur!)
function makeDerivedFrame(baseCanvas, kind) {
  const c = document.createElement('canvas');
  c.width = CELL; c.height = CELL;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false;

  if (kind === 'crouch_0' || kind === 'crouch_1') {
    // Compact low crouch preserving crisp head proportions while tucking body lower onto FOOT_Y=58
    const dx = kind === 'crouch_1' ? 1 : 0;
    ctx.drawImage(baseCanvas, 0, 26, CELL, CELL - 26, dx, 31, CELL, CELL - 31); // compact lower torso & tucked knees
    ctx.drawImage(baseCanvas, 0, 0, CELL, 28, dx + 1, 6, CELL, 28);             // crisp un-squashed head lowered cleanly
    return c;
  }

  if (kind === 'hurt') {
    // Recoil back slightly cleanly (preserve crisp face silhouette, no floating eye box)
    ctx.save();
    ctx.translate(ROOT_X - 2, FOOT_Y);
    ctx.rotate(-0.11);
    ctx.translate(-ROOT_X, -FOOT_Y);
    ctx.drawImage(baseCanvas, 0, 0);
    ctx.restore();
    return c;
  }

  if (kind === 'recover') {
    ctx.save();
    ctx.translate(ROOT_X, FOOT_Y);
    ctx.scale(1.03, 0.96);
    ctx.translate(-ROOT_X, -FOOT_Y);
    ctx.drawImage(baseCanvas, 0, 0);
    ctx.restore();
    return c;
  }

  if (kind === 'interact') {
    // Slight forward lean + extended gentle reach
    ctx.drawImage(baseCanvas, 1, 0);
    return c;
  }

  if (kind === 'talk_1') {
    // Copy idle_1 and open mouth slightly for natural speech alternation
    ctx.drawImage(baseCanvas, 0, 0);
    const id = ctx.getImageData(0, 0, CELL, CELL);
    const d = id.data;
    // Find lower cheek skin center near mouth and add crisp 2x2 warm mouth pixel
    let mouthX = 35, mouthY = 27;
    for (let y = 22; y <= 29; y++) {
      for (let x = 31; x <= 39; x++) {
        const o = (y * CELL + x) * 4;
        if (d[o+3] > 128 && d[o] > 210 && d[o+1] > 165 && d[o+2] > 125) {
          mouthX = x; mouthY = y;
        }
      }
    }
    ctx.fillStyle = '#9e4e44';
    ctx.fillRect(mouthX - 2, mouthY - 1, 2, 2);
    ctx.fillStyle = '#e8907e';
    ctx.fillRect(mouthX - 2, mouthY, 1, 1);
    return c;
  }

  if (kind === 'lookup') {
    ctx.drawImage(baseCanvas, 0, 0);
    return c;
  }

  if (kind === 'victory_1') {
    // Grounded celebratory leap pose with feet snapped onto FOOT_Y
    const srcCtx = baseCanvas.getContext('2d', { willReadFrequently: true });
    const bb = getBBox(srcCtx.getImageData(0, 0, CELL, CELL));
    const shiftY = bb ? (FOOT_Y - bb.maxY) : 0;
    ctx.drawImage(baseCanvas, 0, shiftY);
    return c;
  }

  ctx.drawImage(baseCanvas, 0, 0);
  return c;
}

// Extract all 10 studio-grade equipment & accessory items from the 2x5 magenta sheet
// Produces BOTH exact Nara-scale equipped sprites AND crisp 32x32 UI icons!
function extractEquipment2x5(eqImg) {
  const eq = imgToCanvas(eqImg);
  chromaKeyBFS(eq.data, 'magenta');
  eq.ctx.putImageData(eq.data, 0, 0);

  const cw = Math.floor(eq.c.width / 5);
  const ch = Math.floor(eq.c.height / 2);
  const specs = [
    // Row 0: Headgear (exact proportions relative to Nara's ~18px-wide head in 64x64 cell)
    { id:'cap',      r:0, col:0, kind:'acc', w:22, h:14, pivotX:10, pivotY:11, anchor:'head', layer:'over_head',   ox:1,  oy:3 },
    { id:'beanie',   r:0, col:1, kind:'acc', w:20, h:15, pivotX:10, pivotY:12, anchor:'head', layer:'over_head',   ox:-1, oy:3 },
    { id:'flower',   r:0, col:2, kind:'acc', w:12, h:12, pivotX:6,  pivotY:6,  anchor:'head', layer:'over_head',   ox:-5, oy:4 },
    { id:'crown',    r:0, col:3, kind:'acc', w:17, h:12, pivotX:9,  pivotY:10, anchor:'head', layer:'over_head',   ox:0,  oy:2 },
    { id:'halo',     r:0, col:4, kind:'acc', w:22, h:9,  pivotX:11, pivotY:6,  anchor:'head', layer:'over_head',   ox:0,  oy:-5 },
    // Row 1: Backpack + Held Gameplay Objects
    { id:'backpack', r:1, col:0, kind:'acc', w:16, h:19, pivotX:13, pivotY:9,  anchor:'back',      layer:'behind_body', ox:3, oy:0 },
    { id:'cassette', r:1, col:1, kind:'obj', w:10, h:12, pivotX:5,  pivotY:6,  anchor:'handFront', layer:'in_hand',     ox:1, oy:-1 },
    { id:'potion',   r:1, col:2, kind:'obj', w:10, h:13, pivotX:5,  pivotY:7,  anchor:'handFront', layer:'in_hand',     ox:1, oy:-1 },
    { id:'shield',   r:1, col:3, kind:'obj', w:14, h:16, pivotX:7,  pivotY:8,  anchor:'handFront', layer:'in_hand',     ox:2, oy:0 },
    { id:'lantern',  r:1, col:4, kind:'obj', w:12, h:16, pivotX:6,  pivotY:3,  anchor:'handFront', layer:'in_hand',     ox:1, oy:2 },
  ];

  const accRes = {}, objRes = {}, iconRes = {};

  function resizeClean(srcCanvas, bb, tw, th, itemId) {
    const isHalo = itemId === 'halo';
    const isFlower = itemId === 'flower';
    const sc = Math.min((tw - 1) / bb.w, (th - 1) / bb.h);
    const out = document.createElement('canvas');
    out.width = tw; out.height = th;
    const octx = out.getContext('2d', { willReadFrequently: true });
    octx.imageSmoothingEnabled = false;
    const sctx = srcCanvas.getContext('2d', { willReadFrequently: true });
    const srcD = sctx.getImageData(0, 0, srcCanvas.width, srcCanvas.height).data;
    const SW = srcCanvas.width;
    const oimg = octx.createImageData(tw, th);
    const od = oimg.data;
    const dw = bb.w * sc, dh = bb.h * sc;
    const ox0 = (tw - dw) / 2, oy0 = (th - dh) / 2;

    for (let y = 0; y < th; y++) {
      for (let x = 0; x < tw; x++) {
        const sx = Math.round(bb.x + (x - ox0) / sc);
        const sy = Math.round(bb.y + (y - oy0) / sc);
        if (sx < bb.x || sx > bb.maxX || sy < bb.y || sy > bb.maxY) continue;
        const si = (sy * SW + sx) * 4;
        if (srcD[si + 3] < 140) continue;
        const r = srcD[si], g = srcD[si+1], b = srcD[si+2];
        // Clean residual pink glow around halo or borders (preserve pastel pink on flower!)
        const mag = (r + b) * 0.5 - g;
        if (isHalo && mag > 25 && b > 120) continue;
        if (isFlower && r > 210 && b > 200 && g < 105) continue;
        const oi = (y * tw + x) * 4;
        if (!isHalo && !isFlower && mag > 36 && b > 100) {
          od[oi] = 20; od[oi+1] = 24; od[oi+2] = 36; od[oi+3] = 255;
        } else {
          od[oi] = r; od[oi+1] = g; od[oi+2] = b; od[oi+3] = 255;
        }
      }
    }
    octx.putImageData(oimg, 0, 0);
    return out;
  }

  for (const sp of specs) {
    const x0 = sp.col * cw, y0 = sp.r * ch;
    const bb = getBBox(eq.data, x0, y0, x0 + cw, y0 + ch);
    if (!bb) continue;
    const equippedCv = resizeClean(eq.c, bb, sp.w, sp.h, sp.id);
    const iconCv = resizeClean(eq.c, bb, 32, 32, sp.id);
    iconRes[sp.id] = iconCv;
    if (sp.kind === 'acc') accRes[sp.id] = { canvas: equippedCv, ...sp };
    else objRes[sp.id] = { canvas: equippedCv, ...sp };
  }

  // Also include crisp folded memory note held object
  const noteObj = bakeHeldObjects().note;
  objRes.note = { ...noteObj, id:'note', kind:'obj', anchor:'handFront', layer:'in_hand', ox:1, oy:0 };
  const noteIcon = document.createElement('canvas');
  noteIcon.width = 32; noteIcon.height = 32;
  const nctx = noteIcon.getContext('2d');
  nctx.imageSmoothingEnabled = false;
  nctx.drawImage(noteObj.canvas, 4, 5, 24, 22);
  iconRes.note = noteIcon;

  return { accRes, objRes, iconRes };
}

// Bake crisp Terraria x 2D-Voxel held gameplay objects at Nara's exact 64x64 pixel density
function bakeHeldObjects() {
  function drawGrid(rows, pal, pivotX, pivotY) {
    const h = rows.length, w = rows[0].length;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const ch = rows[y][x];
        if (ch === '.' || !pal[ch]) continue;
        ctx.fillStyle = pal[ch];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return { canvas: c, w, h, pivotX, pivotY };
  }

  return {
    cassette: drawGrid([
      '..KKKKKKKK..',
      '.KGGGGGGGGK.',
      'KGDTTTTTTDGK',
      'KDTWWTTWWTDK',
      'KDTWKTTKWTDK',
      'KDTWWTTWWTDK',
      'KGDDDDDDDDGK',
      'KDDGGGGGGDDK',
      '.KKKKKKKKKK.',
    ], { K:'#141824', G:'#e5c16c', D:'#2e3948', T:'#4f6375', W:'#f5ead4' }, 6, 5),

    potion: drawGrid([
      '...KKKK...',
      '...KCCK...',
      '..KGGGGK..',
      '...KLLK...',
      '..KLHHLK..',
      '.KLHAAALK.',
      '.KLAAAADK.',
      '.KLAAAADK.',
      '.KLAADDDK.',
      '..KDDDDK..',
      '...KKKK...',
    ], { K:'#141824', C:'#a8784e', G:'#e5c16c', L:'#a4e8dc', H:'#eefcf8', A:'#52b8a8', D:'#2b736b' }, 5, 4),

    shield: drawGrid([
      '....KKKKKK....',
      '..KKGGGGGGKK..',
      '.KGGLLLLLLGGK.',
      'KGLHHBBBBHHLGK',
      'KGLHBBBBBBHLGK',
      'KGLBBGGGGGBLGK',
      'KGLBBGHHGBBLGK',
      'KGLBBGGGGGBLGK',
      'KGLHBBBBBBHLGK',
      '.KGLBBBBSSLGK.',
      '.KGGLLSSLLGGK.',
      '..KGGSSSSGGK..',
      '...KGGGGGGK...',
      '....KKKKKK....',
    ], { K:'#141824', G:'#dfb962', L:'#f7e5a8', H:'#ede4ff', B:'#8d79b8', S:'#4c3f6e' }, 7, 7),

    lantern: drawGrid([
      '....KKK....',
      '...KGGGK...',
      '..KDDDDDK..',
      '.KGGGGGGGK.',
      '.KGWYYYWK..',
      '.KGWYHYWGK.',
      '.KGWYYYWK..',
      '.KGDAAADGK.',
      '.KGGGGGGGK.',
      '..KDDDDDK..',
      '...KKKKK...',
    ], { K:'#141824', G:'#dfb962', D:'#423934', W:'#f8ecd0', Y:'#f5c156', H:'#fffbe8', A:'#d47c3e' }, 5, 2),

    note: drawGrid([
      '..KKKKKKK..',
      '.KPPPPPGGK.',
      '.KPIIIPPGK.',
      '.KPPPPPPPK.',
      '.KPIIIIPPK.',
      '.KPPPPPPPK.',
      '.KPIIIPSSK.',
      '.KSSSSSSSK.',
      '..KKKKKKK..',
    ], { K:'#141824', P:'#f5ead4', S:'#cbb896', I:'#4c5c70', G:'#d9684e' }, 5, 5),
  };
}

// Crop Nara's crisp high-res portrait from nara_concept_sheet.jpg for dialogue/cinematic portraits
function extractPortrait(conceptImg) {
  const rx = Math.floor(conceptImg.width * 0.70);
  const ry = Math.floor(conceptImg.height * 0.08);
  const rw = Math.floor(conceptImg.width * 0.25);
  const rh = Math.floor(conceptImg.height * 0.50);
  const { c, ctx, data } = imgToCanvas(conceptImg, rx, ry, rw, rh);
  chromaKeyBFS(data, 'slate');
  ctx.putImageData(data, 0, 0);
  const bb = getBBox(data);
  const out = document.createElement('canvas');
  out.width = 96; out.height = 96;
  const octx = out.getContext('2d');
  octx.imageSmoothingEnabled = false;
  if (bb) {
    const sc = Math.min(92 / bb.w, 92 / bb.h);
    const dw = Math.round(bb.w * sc), dh = Math.round(bb.h * sc);
    octx.drawImage(c, bb.x, bb.y, bb.w, bb.h, Math.floor((96 - dw)/2), 96 - dh, dw, dh);
  }
  return out;
}

async function run() {
  const log = msg => { document.getElementById('log').textContent += '\\n' + msg; };
  try {
    const [locImg, actImg, conImg, eqImg] = await Promise.all([
      loadImg('/src/locomotion'),
      loadImg('/src/action'),
      loadImg('/src/concept'),
      loadImg('/src/equipment'),
    ]);
    log('Loaded images: ' + locImg.width + 'x' + locImg.height + ', ' + actImg.width + 'x' + actImg.height + ', ' + conImg.width + 'x' + conImg.height + ', ' + eqImg.width + 'x' + eqImg.height);

    // 1. Chroma key both sprite sheets
    const loc = imgToCanvas(locImg);
    chromaKeyBFS(loc.data, 'magenta');
    loc.ctx.putImageData(loc.data, 0, 0);

    const act = imgToCanvas(actImg);
    chromaKeyBFS(act.data, 'magenta');
    act.ctx.putImageData(act.data, 0, 0);

    // 2. Measure 2x4 grid cells on both sheets and lock a SINGLE uniform scale from idle_0!
    function slice2x4(sheet) {
      const cw = Math.floor(sheet.c.width / 4);
      const ch = Math.floor(sheet.c.height / 2);
      const cells = [];
      for (let r = 0; r < 2; r++) {
        for (let col = 0; col < 4; col++) {
          const x0 = col * cw, y0 = r * ch;
          const bb = getBBox(sheet.data, x0, y0, x0 + cw, y0 + ch);
          cells.push({ r, col, bb, coreCX: bb ? getCoreCenterX(sheet.data, bb) : x0 + cw/2 });
        }
      }
      return cells;
    }

    const locCells = slice2x4(loc);
    const actCells = slice2x4(act);

    // Lock uniform pixel scale from idle_0 height -> TARGET_STAND_H (46px)
    const standRefH = locCells[0].bb.h;
    const locScale = TARGET_STAND_H / standRefH;
    // Match action sheet head/body scale to locomotion sheet using turn/brake standing height
    const actStandRefH = Math.max(actCells[5].bb.h, actCells[6].bb.h);
    const actScale = TARGET_STAND_H / actStandRefH;
    log('Locked scales: locScale=' + locScale.toFixed(4) + ' (refH=' + standRefH + '), actScale=' + actScale.toFixed(4) + ' (refH=' + actStandRefH + ')');

    // Bake the 16 primary frames into crisp 64x64 cells
    const rawFrames = {};
    const locNames = ['idle_0','idle_1','idle_2','idle_3','run_0','run_1','run_2','run_3'];
    const actNames = ['jump_start','ascend','fall','land','dash_0','brake','turn','wall'];

    locNames.forEach((name, i) => {
      const cell = locCells[i];
      // Slight natural stride height lift on run_3 (airborne stride)
      const footT = (name === 'run_3') ? FOOT_Y - 2 : FOOT_Y;
      rawFrames[name] = bakeCell64(loc.c, cell.bb, locScale, cell.coreCX, footT);
    });

    actNames.forEach((name, i) => {
      const cell = actCells[i];
      const footT = (name === 'ascend' || name === 'fall') ? FOOT_Y - 3 : FOOT_Y;
      rawFrames[name] = bakeCell64(act.c, cell.bb, actScale, cell.coreCX, footT);
    });

    // Derive the remaining action/narrative frames cleanly so ALL 17+ animations have dedicated crisp frames!
    rawFrames.dash_1   = bakeCell64(act.c, actCells[4].bb, actScale, actCells[4].coreCX, FOOT_Y - 1, 1, 0);
    rawFrames.crouch_0 = makeDerivedFrame(rawFrames.jump_start, 'crouch_0');
    rawFrames.crouch_1 = makeDerivedFrame(rawFrames.land, 'crouch_1');
    rawFrames.hurt     = makeDerivedFrame(rawFrames.brake, 'hurt');
    rawFrames.recover  = makeDerivedFrame(rawFrames.land, 'recover');
    rawFrames.interact = makeDerivedFrame(rawFrames.idle_1, 'interact');
    rawFrames.talk_0   = makeDerivedFrame(rawFrames.idle_0, 'talk_0');
    rawFrames.talk_1   = makeDerivedFrame(rawFrames.idle_1, 'talk_1');
    rawFrames.lookup   = makeDerivedFrame(rawFrames.idle_0, 'lookup');
    rawFrames.victory_0 = makeDerivedFrame(rawFrames.idle_1, 'victory_0');
    rawFrames.victory_1 = makeDerivedFrame(rawFrames.ascend, 'victory_1');

    // 3. Pack ALL 27 frames into a single uniform master spritesheet (cols=9, rows=3 -> 576x192)
    const frameOrder = [
      'idle_0','idle_1','idle_2','idle_3',
      'run_0','run_1','run_2','run_3',
      'jump_start','ascend','fall','land',
      'dash_0','dash_1','brake','turn','wall',
      'crouch_0','crouch_1','hurt','recover',
      'interact','talk_0','talk_1','lookup',
      'victory_0','victory_1'
    ];
    const COLS = 9, ROWS = Math.ceil(frameOrder.length / COLS);
    const sheet = document.createElement('canvas');
    sheet.width = COLS * CELL;
    sheet.height = ROWS * CELL;
    const sctx = sheet.getContext('2d');
    sctx.imageSmoothingEnabled = false;

    const framesMeta = {};
    frameOrder.forEach((name, idx) => {
      const col = idx % COLS, row = Math.floor(idx / COLS);
      const fc = rawFrames[name];
      sctx.drawImage(fc, col * CELL, row * CELL);
      const anchors = detectAnchors(fc, name);
      framesMeta[name] = {
        index: idx,
        x: col * CELL,
        y: row * CELL,
        w: CELL,
        h: CELL,
        anchors,
      };
    });

    // 4. Extract 6 matching accessories + 5 held objects + 11 crisp 32x32 UI icons + portrait
    const { accRes, objRes, iconRes } = extractEquipment2x5(eqImg);
    log('Extracted equipment: acc=' + Object.keys(accRes).join(',') + ' obj=' + Object.keys(objRes).join(','));
    const portraitCv = extractPortrait(conImg);

    // 5. Render a 2x-zoomed Visual QA Verification Sheet showing:
    //    - Top: All 27 frames with root/head/back/handFront anchor crosshairs
    //    - Bottom: Nara wearing every accessory & held object at exact anchored positions!
    const qaW = COLS * 88, qaH = ROWS * 88 + 160;
    const qa = document.createElement('canvas');
    qa.width = qaW; qa.height = qaH;
    const qctx = qa.getContext('2d');
    qctx.imageSmoothingEnabled = false;
    qctx.fillStyle = '#101822';
    qctx.fillRect(0, 0, qaW, qaH);

    frameOrder.forEach((name, idx) => {
      const col = idx % COLS, row = Math.floor(idx / COLS);
      const bx = col * 88 + 12, by = row * 88 + 16;
      qctx.fillStyle = '#182430';
      qctx.fillRect(bx, by, CELL, CELL);
      qctx.fillStyle = '#3b4e5e';
      qctx.fillRect(bx, by + FOOT_Y, CELL, 1); // ground line
      qctx.drawImage(rawFrames[name], bx, by);
      const a = framesMeta[name].anchors;
      // Draw anchor dots: head=gold, back=cyan, handFront=lime, root=red
      const mark = (pt, col) => {
        if (!pt) return;
        qctx.fillStyle = col;
        qctx.fillRect(bx + pt.x - 1, by + pt.y - 1, 3, 3);
      };
      mark(a.head, '#f5d26b');
      mark(a.back, '#62d4e8');
      mark(a.handFront, '#7ae87a');
      mark(a.root, '#ff5c5c');
      qctx.fillStyle = '#d7e2ec';
      qctx.font = '9px monospace';
      qctx.fillText(name, bx + 2, by - 3);
    });

    // Bottom showcase: Nara at 2x scale wearing each accessory + held item!
    const combos = [
      { label:'CAP + BACKPACK', frame:'idle_0', hat:'cap', back:'backpack', hand:null },
      { label:'BEANIE + RUN', frame:'run_0', hat:'beanie', back:'backpack', hand:null },
      { label:'FLOWER + JUMP', frame:'ascend', hat:'flower', back:null, hand:'lantern' },
      { label:'CROWN + DASH', frame:'dash_0', hat:'crown', back:null, hand:'shield' },
      { label:'HALO + TALK', frame:'talk_1', hat:'halo', back:'backpack', hand:'cassette' },
      { label:'CAP + CROUCH', frame:'crouch_0', hat:'cap', back:'backpack', hand:'potion' },
    ];
    const baseY = ROWS * 88 + 16;
    combos.forEach((cb, i) => {
      const bx = 14 + i * 128;
      qctx.fillStyle = '#182430';
      qctx.fillRect(bx, baseY, 120, 128);
      qctx.fillStyle = '#485a68';
      qctx.fillRect(bx, baseY + FOOT_Y * 2, 120, 2);
      const fm = framesMeta[cb.frame];
      const a = fm.anchors;
      const ox = bx - 4;
      // Layer 0: Back accessory (backpack)
      if (cb.back && accRes[cb.back]) {
        const bk = accRes[cb.back];
        qctx.drawImage(bk.canvas, Math.round(ox + (a.back.x + (bk.ox||0) - bk.pivotX) * 2), Math.round(baseY + (a.back.y + (bk.oy||0) - bk.pivotY) * 2), bk.w * 2, bk.h * 2);
      }
      // Layer 2: Nara body
      qctx.drawImage(rawFrames[cb.frame], ox, baseY, CELL * 2, CELL * 2);
      // Layer 5: Held object
      if (cb.hand && objRes[cb.hand]) {
        const ob = objRes[cb.hand];
        qctx.drawImage(ob.canvas, Math.round(ox + (a.handFront.x + (ob.ox||0) - ob.pivotX) * 2), Math.round(baseY + (a.handFront.y + (ob.oy||0) - ob.pivotY) * 2), ob.w * 2, ob.h * 2);
      }
      // Layer 6: Headgear
      if (cb.hat && accRes[cb.hat]) {
        const ht = accRes[cb.hat];
        qctx.drawImage(ht.canvas, Math.round(ox + (a.head.x + (ht.ox||0) - ht.pivotX) * 2), Math.round(baseY + (a.head.y + (ht.oy||0) - ht.pivotY) * 2), ht.w * 2, ht.h * 2);
      }
      qctx.fillStyle = '#f2e4c4';
      qctx.font = '9px monospace';
      qctx.fillText(cb.label, bx + 4, baseY + 124);
    });

    // Build atlas JSON metadata
    const atlas = {
      version: '2.0',
      cellWidth: CELL,
      cellHeight: CELL,
      root: { x: ROOT_X, y: FOOT_Y },
      drawScale: 0.85,
      standingHeightPx: TARGET_STAND_H,
      sheetCols: COLS,
      sheetRows: ROWS,
      animations: {
        idle:     { frames: ['idle_0','idle_0','idle_1','idle_1','idle_2','idle_3','idle_0','idle_0'], fps: 4.5, loop: true },
        walk:     { frames: ['run_0','run_1','run_2','run_3'], fps: 6.5, loop: true },
        run:      { frames: ['run_0','run_1','run_2','run_3'], fps: 10.5, loop: true },
        brake:    { frames: ['brake'], fps: 8, loop: false },
        turn:     { frames: ['turn'], fps: 10, loop: false },
        jump:     { frames: ['jump_start','ascend','ascend'], fps: 12, loop: false },
        ascend:   { frames: ['ascend'], fps: 8, loop: true },
        djump:    { frames: ['ascend','fall'], fps: 10, loop: false },
        fall:     { frames: ['fall'], fps: 6, loop: true },
        land:     { frames: ['land'], fps: 10, loop: false },
        dash:     { frames: ['dash_0','dash_1'], fps: 14, loop: true },
        wall:     { frames: ['wall'], fps: 6, loop: true },
        crouch:   { frames: ['crouch_0','crouch_1'], fps: 6, loop: true },
        hurt:     { frames: ['hurt'], fps: 8, loop: false },
        recover:  { frames: ['recover','idle_0'], fps: 7, loop: false },
        interact: { frames: ['interact','idle_1'], fps: 4, loop: true },
        talk:     { frames: ['talk_0','talk_1','idle_1','talk_1'], fps: 6, loop: true },
        lookup:   { frames: ['lookup'], fps: 4, loop: true },
        victory:  { frames: ['victory_0','victory_1'], fps: 5, loop: true },
      },
      accessories: Object.fromEntries(Object.entries(accRes).map(([id, v]) => [id, {
        w: v.w, h: v.h, pivotX: v.pivotX, pivotY: v.pivotY,
        anchor: v.anchor, layer: v.layer,
        offsetX: v.ox || 0, offsetY: v.oy || 0,
      }])),
      objects: Object.fromEntries(Object.entries(objRes).map(([id, v]) => [id, {
        w: v.w, h: v.h, pivotX: v.pivotX, pivotY: v.pivotY,
        anchor: v.anchor, layer: v.layer,
        offsetX: v.ox || 0, offsetY: v.oy || 0,
      }])),
      frames: framesMeta,
    };

    const payload = {
      sheetPng: sheet.toDataURL('image/png'),
      portraitPng: portraitCv.toDataURL('image/png'),
      qaPng: qa.toDataURL('image/png'),
      accessories: Object.fromEntries(Object.entries(accRes).map(([id, v]) => [id, v.canvas.toDataURL('image/png')])),
      objects: Object.fromEntries(Object.entries(objRes).map(([id, v]) => [id, v.canvas.toDataURL('image/png')])),
      icons: Object.fromEntries(Object.entries(iconRes).map(([id, cv]) => [id, cv.toDataURL('image/png')])),
      atlas,
    };

    await fetch('/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    log('SAVED_OK');
    document.title = 'DONE_OK';
  } catch (err) {
    log('ERROR: ' + err.stack);
    document.title = 'DONE_ERR';
  }
}
run();
</script></body></html>`;

function saveDataUrl(dataUrl, destPath) {
  const b64 = dataUrl.replace(/^data:image\/png;base64,/, '');
  fs.writeFileSync(destPath, Buffer.from(b64, 'base64'));
}

let serverDone = false;
const server = http.createServer((req, res) => {
  if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(HTML_RUNNER);
    return;
  }
  if (req.url.startsWith('/src/')) {
    const key = req.url.slice(5);
    const fp = SRC_FILES[key];
    if (fp && fs.existsSync(fp)) {
      res.writeHead(200, { 'Content-Type': 'image/jpeg' });
      fs.createReadStream(fp).pipe(res);
      return;
    }
  }
  if (req.url === '/save' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const data = JSON.parse(body);
        saveDataUrl(data.sheetPng, path.join(OUT_DIR, 'nara_master_sheet.png'));
        saveDataUrl(data.portraitPng, path.join(OUT_DIR, 'nara_portrait.png'));
        saveDataUrl(data.qaPng, path.join(DOC_IMG_DIR, 'qa_anchors_and_combos.png'));
        for (const [id, url] of Object.entries(data.accessories)) {
          saveDataUrl(url, path.join(ACC_OUT_DIR, `${id}.png`));
        }
        for (const [id, url] of Object.entries(data.objects)) {
          saveDataUrl(url, path.join(OBJ_OUT_DIR, `${id}.png`));
        }
        for (const [id, url] of Object.entries(data.icons || {})) {
          saveDataUrl(url, path.join(ICON_OUT_DIR, `${id}.png`));
        }
        fs.writeFileSync(path.join(OUT_DIR, 'nara_atlas.json'), JSON.stringify(data.atlas, null, 2));
        fs.writeFileSync(path.join(ROOT, 'js', '43a_nara_atlas.js'),
          '/* Auto-generated by tools/build_nara_v2.mjs — Nara v2 64x64 Atlas & Per-Frame Anchors */\n"use strict";\nwindow.NARA_V2_ATLAS = ' + JSON.stringify(data.atlas) + ';\n');
        console.log('BAKE_OK frames=' + Object.keys(data.atlas.frames).length +
          ' accessories=' + Object.keys(data.accessories).length +
          ' objects=' + Object.keys(data.objects).length +
          ' icons=' + Object.keys(data.icons || {}).length);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end('{"ok":true}');
        serverDone = true;
        setTimeout(() => { server.close(); process.exit(0); }, 300);
      } catch (e) {
        console.error('SAVE_ERR', e);
        res.writeHead(500);
        res.end(String(e));
      }
    });
    return;
  }
  res.writeHead(404);
  res.end('Not found');
});

server.listen(0, '127.0.0.1', () => {
  const port = server.address().port;
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const child = spawn(chromePath, [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--virtual-time-budget=12000',
    `http://127.0.0.1:${port}/`,
  ], { stdio: 'ignore' });
  setTimeout(() => {
    if (!serverDone) {
      try { child.kill(); } catch {}
      console.error('TIMEOUT waiting for Chrome baker');
      process.exit(1);
    }
  }, 20000);
});
