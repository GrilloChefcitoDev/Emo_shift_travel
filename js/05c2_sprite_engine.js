/* ============================================================
   EMO-SHIFT TRAVEL v9.0 — MÓDULO 5c2: MOTOR DE SPRITES DE NARA
   ------------------------------------------------------------
   Reemplaza al chibi 16x32 por el sprite REAL de Nara (40x36,
   baseline 34) generado desde los GIFs del autor. Los frames viven
   en 05_nara_data.js como RLE [valor,longitud,...] sobre una
   paleta de "roles" (una zona del cuerpo por letra):

     O contorno · S/D piel · H/h/H2 pelo · C/c chaqueta · W cuello
     F/f bufanda · Y/y franja de bufanda · K/k falda · P/p leggings
     B/b botas · G/g brillos

   ¿CÓMO FUNCIONA EL RECOLOREO?
   1. naraLUT() construye la paleta FINAL del frame con prioridad:
        OUTFIT equipado  >  BUFANDA equipada  >  EMOCIÓN activa  >  ANCLA base
      - Sin outfit equipado, la ropa reacciona a la emoción (ira=rojos,
        calma=azules...) igual que en versiones anteriores.
      - Con un outfit equipado, esa prenda mantiene SU color fijo.
   2. naraCanvas() decodifica el RLE a un canvas y lo cachea por
      (anim|dir|frame|emoción|outfit|bufanda|variante): pintar un
      frame ya cacheado cuesta cero.

   PARA MODIFICAR:
   - Colores base de Nara   -> 05_nara_data.js (anchors)
   - Paletas por emoción    -> 05_nara_data.js (emotions)
   - Añadir outfit/bufanda  -> 05_nara_data.js (outfits/scarves) + OUTFITS
     de 23_customize.js para listarla en la tienda.
   - Tamaño de dibujo       -> NARA_DRAW_SCALE (abajo)
   ============================================================ */
"use strict";

// Escala base del personaje en juego. El frame es 40x36 (Nara mide
// ~30 px de alto); con 1.35 se dibuja a ~41 px: presencia mayor sin
// romper la física (el hitbox sigue siendo 18x26).
const NARA_DRAW_SCALE = 1.35;

// Dimensiones del hitbox (sin cambios desde v4 — toda la física depende)
const NARA_HITBOX_W = 18, NARA_HITBOX_H = 26;

const SpriteEngine = {
  naraCache: {},   // clave: anim|dir|frame|emo|outfit|scarf|variante
  worldCache: {},  // clave: sprite|frame|paleta

  // Decodifica RLE [valor,longitud,...] a un Uint8Array de w*h índices.
  decodeRLE(rle, w, h){
    const out = new Uint8Array(w*h);
    let p = 0;
    for(let i=0;i<rle.length;i+=2){
      const v = rle[i], c = rle[i+1];
      for(let k=0;k<c && p<out.length;k++) out[p++] = v;
    }
    return out;
  },

  // Convierte índices -> canvas usando una tabla de colores (lut).
  // El índice 255 significa "píxel transparente".
  idxToCanvas(idx, w, h, lut){
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const c = cv.getContext('2d');
    const imgData = c.createImageData(w, h);
    for(let i=0;i<idx.length;i++){
      const v = idx[i];
      if(v === 255) continue;
      const col = lut[v];
      imgData.data[i*4]   = col[0];
      imgData.data[i*4+1] = col[1];
      imgData.data[i*4+2] = col[2];
      imgData.data[i*4+3] = col.length > 3 ? col[3] : 255;
    }
    c.putImageData(imgData, 0, 0);
    return cv;
  },

  // Tabla de colores FINAL de Nara para (emoción, outfit, bufanda).
  // Prioridad: outfit > bufanda > emoción > ancla. 255 = transparente.
  naraLUT(emotion, outfit, scarf, whiteFlash){
    const roles = NARA_DATA.roles;
    const roleIdx = {};
    roles.forEach((r,i)=> roleIdx[r]=i);
    const emo  = (emotion && NARA_DATA.emotions[emotion]) || {};
    const out  = (outfit && NARA_DATA.outfits[outfit]) || {};
    const scf  = (scarf && NARA_DATA.scarves[scarf]) || {};
    const lut = NARA_DATA.anchors.map((rgb, i)=>{
      const role = roles[i];
      const c = out[role] || scf[role] || emo[role] || rgb;
      return [c[0], c[1], c[2], 255];
    });
    // Variante 'flash': frame blanco de daño
    if(whiteFlash) for(let i=0;i<lut.length;i++) lut[i] = [255,244,230,255];
    lut.push([0,0,0,0]); // índice 255 = transparente
    return lut;
  },

  // Canvas de UN frame de Nara (cacheado). variant: null | 'flash'
  naraCanvas(anim, dir, fi, emotion, outfit, scarf, variant){
    const key = [anim,dir,fi,emotion||'x',outfit||'x',scarf||'x',variant||''].join('|');
    if(this.naraCache[key]) return this.naraCache[key];
    const A = NARA_DATA.anims[anim];
    if(!A) return null;
    const rle = A[dir === 'west' ? 'west' : 'east'][fi];
    if(!rle) return null;
    const idx = this.decodeRLE(rle, NARA_DATA.frameW, NARA_DATA.frameH);
    const whiteFlash = variant === 'flash';
    const cv = this.idxToCanvas(idx, NARA_DATA.frameW, NARA_DATA.frameH,
                                this.naraLUT(emotion, outfit, scarf, whiteFlash));
    this.naraCache[key] = cv;
    return cv;
  },

  // Limpia la caché (no es necesario llamarla: la clave incluye todo).
  clearNaraCache(){ this.naraCache = {}; },

  // Canvas de un sprite del mundo (WORLD_DATA en 05_world_data.js).
  // pal: paleta RGB opcional para teñir (p. ej. tiles por emoción).
  worldCanvas(key, fi, pal, palKey){
    const pk = palKey || 'fixed';
    const key2 = key+'|'+fi+'|'+pk;
    if(this.worldCache[key2]) return this.worldCache[key2];
    const D = WORLD_DATA[key];
    if(!D) return null;
    const idx = this.decodeRLE(D.frames[fi] || D.frames[0], D.w, D.h);
    const palette = (pal || D.pal).map(c => {
      if(Array.isArray(c)) return [c[0], c[1], c[2], 255];
      return [parseInt(c.slice(1,3),16), parseInt(c.slice(3,5),16), parseInt(c.slice(5,7),16), 255];
    });
    palette.push([0,0,0,0]);
    const cv = this.idxToCanvas(idx, D.w, D.h, palette);
    this.worldCache[key2] = cv;
    return cv;
  },

  // Dibuja un sprite del mundo por su esquina superior izquierda.
  drawWorld(ctx, key, fi, x, y, pal, palKey){
    const cv = this.worldCanvas(key, fi, pal, palKey);
    if(!cv) return;
    ctx.drawImage(cv, Math.round(x), Math.round(y));
  },

  // Dibuja un sprite del mundo ANCLADO: (cx, bottomY) = centro horizontal
  // y línea de pies, con escala opcional (s>1 agranda; s<0 espeja).
  drawWorldAnchored(ctx, key, fi, cx, bottomY, pal, palKey, scale){
    const D = WORLD_DATA[key];
    if(!D) return;
    const cv = this.worldCanvas(key, fi, pal, palKey);
    if(!cv) return;
    const s = Math.abs(scale || 1);
    const dx = Math.round(cx - D.ax * s);
    const dy = Math.round(bottomY - D.ay * s);
    if(scale && scale < 0){
      ctx.save();
      ctx.translate(Math.round(cx + D.ax * s), dy);
      ctx.scale(-1, 1);
      ctx.drawImage(cv, 0, 0, D.w * s, D.h * s);
      ctx.restore();
    } else {
      ctx.drawImage(cv, dx, dy, D.w * s, D.h * s);
    }
  },

  // ---------- ANIMACIÓN ----------
  // Índice de frame para un contador continuo de ticks (60 fps).
  animFrame(anim, frameT){
    const A = NARA_DATA.anims[anim];
    if(!A) return 0;
    const n = A.east.length;
    const f = Math.floor(frameT * A.fps / 60);
    if(A.loop) return ((f % n) + n) % n;
    return Math.min(n-1, Math.max(0, f));
  },

  // ---------- DIBUJO PRINCIPAL DE NARA ----------
  // MISMA FIRMA que v4/v7 para no romper a quien la llama:
  //   drawNara(ctx, x, y, state, frame, emotion, facing, alpha, scale, acc, fx)
  //   x,y   = esquina sup-izq del HITBOX (18x26)
  //   frame = contador continuo (animTime, o runCycle para run/walk)
  //   fx    = { squash, stretch, tilt, bob } — deformación anclada a los pies
  // Estados soportados: idle walk run jump djump fall wall dash hurt
  //                     crouch lookup interact victory
  drawNara(ctx, x, y, state, frame, emotion, facing, alpha=1, scale=1, acc=null, fx=null){
    if(typeof NARA_DATA === 'undefined') return;
    // 1) estado -> animación real
    let anim = state;
    let ft = frame;
    if(state === 'walk'){ anim = 'run'; ft = frame * 0.5; }        // caminar = trote suave
    else if(state === 'djump'){ anim = 'jump'; ft = frame + 20; }  // doble salto = salto avanzado
    // v11.1 FIX — animación de caída: el estado 'fall' ya NO tiene su
    // propio ciclo que loopea (causa del bug "jump loop"). Lo mapeamos al
    // ÚLTIMO frame de 'jump' (loop=false), tal como pide el usuario: "que
    // se quede en el último frame de la animación de salto y que al tocar
    // el suelo entonces se vuelva a su animación de idle". Funciona tanto
    // si la caída viene de un salto (frame ya avanzó a n-1 durante el
    // ascenso) como si viene de caminar por un borde (ft=9999 fuerza clamp
    // al último frame).
    else if(state === 'fall'){ anim = 'jump'; ft = 9999; }
    if(!NARA_DATA.anims[anim]) anim = 'idle';
    const A = NARA_DATA.anims[anim];
    const n = A.east.length;
    let fi = Math.floor(ft * A.fps / 60);
    fi = A.loop ? ((fi % n) + n) % n : Math.min(n-1, Math.max(0, fi));

    // 2) look equipado (outfit/bufanda del guardarropa; P2 tiene el suyo)
    const outfit = (acc && acc.outfit) || 'standard';
    const scarf  = (acc && acc.scarf)  || 'default';
    const variant = null;   // 'flash' lo usa el render en golpes fuertes
    const cv = this.naraCanvas(anim, facing < 0 ? 'west' : 'east', fi, emotion, outfit, scarf, variant);
    if(!cv) return;

    // 3) anclaje a los PIES del hitbox y centrado horizontal
    // v9.5 — mismo FIX que el motor PNG: si el estado es 'crouch',
    // usar CROUCH_H (16) para footY. Sin esto, los pies del sprite
    // se dibujan 10px por debajo del suelo al agacharse.
    const s = NARA_DRAW_SCALE * (scale || 1);
    const drawW = NARA_DATA.frameW * s, drawH = NARA_DATA.frameH * s;
    const cx = x + (NARA_HITBOX_W/2) * (scale || 1);   // centro del hitbox
    const hitH = (state === 'crouch') ? (CFG.CROUCH_H || 16) : NARA_HITBOX_H;
    const footY = y + hitH * (scale || 1);             // línea de los pies
    const dx = cx - drawW/2;
    const dy = footY - NARA_DATA.baseline * s;

    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.imageSmoothingEnabled = false;   // píxeles nítidos al escalar
    // 4) deformación squash & stretch anclada a los pies (game feel v4)
    if(fx && (fx.squash || fx.stretch || fx.tilt || fx.bob)){
      const sq = fx.squash || 0, st = fx.stretch || 0;
      const sx2 = 1 + 0.34*sq - 0.12*st;
      const sy2 = 1 - 0.36*sq + 0.16*st;
      ctx.translate(cx, footY);
      if(fx.tilt) ctx.rotate(Math.max(-0.16, Math.min(0.16, fx.tilt)));
      ctx.scale(sx2, sy2);
      ctx.translate(-cx, -footY);
      if(fx.bob) ctx.translate(0, -fx.bob * s);
    }
    ctx.drawImage(cv, dx, dy, drawW, drawH);
    if(fx && fx.hitFlashColor && fx.hitFlashAlpha > 0){
      const flashCv = this.naraCanvas(anim, facing < 0 ? 'west' : 'east', fi, emotion, outfit, scarf, 'flash');
      if(flashCv){
        ctx.save();
        ctx.globalAlpha *= Math.min(1, fx.hitFlashAlpha);
        ctx.drawImage(flashCv, dx, dy, drawW, drawH);
        ctx.restore();
      }
    }
    // 5) gorro equipado (overlay de píxeles sobre la cabeza)
    if(acc && acc.hat && acc.hat !== 'none'){
      drawHat(ctx, cx, footY, acc.hat, emotion, s);
    }
    ctx.restore();
  },

  // Dimensiones del frame de Nara (depuración / vista previa)
  naraSize(){ return { w: NARA_DATA.frameW, h: NARA_DATA.frameH, baseline: NARA_DATA.baseline }; }
};

// ------------------------------------------------------------
// v9.3 — FUNCIÓN RLE ORIGINAL (nombre exclusivo)
// Se llama drawNaraRLE para que el motor PNG (05c3_nara_png.js)
// pueda guardarlo como fallback SIN que el alias apunte a sí mismo.
// Esto resuelve la recursión infinita del fallback detectada en la
// auditoría: si un PNG no carga, el fallback llama a drawNaraRLE,
// no a la nueva drawNara (que es la del PNG y se llamaría a sí misma).
// ------------------------------------------------------------
function drawNaraRLE(ctx, x, y, state, frame, emotion, facing, alpha, scale, accessory, fx){
  return SpriteEngine.drawNara(ctx, x, y, state, frame, emotion, facing, alpha, scale, accessory, fx);
}

// Nombre público usado por el juego cuando NO se activa el motor PNG.
// Si 05c3_nara_png.js está cargado, esa versión reemplaza esta.
function drawNara(ctx, x, y, state, frame, emotion, facing, alpha, scale, accessory, fx){
  return drawNaraRLE(ctx, x, y, state, frame, emotion, facing, alpha, scale, accessory, fx);
}

// ------------------------------------------------------------
// GORROS — overlays de píxeles sobre la cabeza de Nara.
// Diseñados para el frame 40x36; ox/oy = offset desde la esquina
// del frame ANTES de escalar (se multiplican por s dentro).
// Solo se ofrecen los que encajan con el estilo del sprite.
// ------------------------------------------------------------
const HATS = {
  cap: {   // gorra del andén
    w:14, h:5, ox:13, oy:0,
    colors:['#2a2434','#4a4458','#e8743c'],
    map:['..XXXXXXXX..','..XXXXXXXX..','.XXXXXXXXXX..','XXXXXXXXXXXX.','...OOOOOO....']
  },
  beanie: { // gorro de lana
    w:14, h:6, ox:13, oy:-1,
    colors:['#c44a3a','#8a2c1e','#f4e8d0'],
    map:['..XXXXXXXX..','.XXXXXXXXXX.','XXXXXXXXXXXX.','XXXXXXXXXXXX.','...YYYYYY....','.............']
  },
  crown: {  // corona (premio final)
    w:14, h:7, ox:13, oy:-4,
    colors:['#f4c842','#ffe08a','#d2492a','#c47f1a'],
    map:['.X...X...X....','.X...X...X....','.XX.XXX.XX....','XXXXXXXXXXXX..','XXXXXXXXXXXX..','.RRRRRRRRRR...','XXXXXXXXXXXX..']
  },
  flower: { // flor en el pelo
    w:9, h:8, ox:9, oy:-4,
    colors:['#e8743c','#f4c842','#3d5224'],
    map:['.X...X...','.XXX.XXX.','.X.FFF.X.','..XFyF...','.X.FFF...','.X...X...','....G....','...G.....']
  },
  halo: {   // aureola (logro supremo)
    w:16, h:4, ox:12, oy:-8,
    colors:['#f4c842','#ffe08a'],
    map:['....XXXXXX....','..XX......XX..','..X........X..','....XXXXXX....']
  },
  none: null,
};

// Dibuja el gorro equipado. (cx, footY) = centro del personaje y pies; s = escala.
// v9.3 — Recibe frameW y baseline OPCIONALES para soportar tanto el
// motor RLE (40x36, baseline 34) como el motor PNG (48x48, baseline 38).
// Si no se pasan, cae a NARA_DATA (motor RLE) por compatibilidad.
function drawHat(ctx, cx, footY, hatId, emotion, s, frameW, baseline){
  const hat = HATS[hatId];
  if(!hat) return;
  // v9.3: usa las métricas del motor activo (PNG o RLE), no las
  // hardcodeadas de NARA_DATA. Así el gorro se alinea con el sprite
  // real (48x48 PNG o 40x36 RLE).
  const fw = frameW || NARA_DATA.frameW;
  const bl = baseline || NARA_DATA.baseline;
  const cacheKey = 'hat|'+hatId;
  let cv = SpriteEngine.naraCache[cacheKey];
  if(!cv){
    const c2 = document.createElement('canvas');
    c2.width = hat.w; c2.height = hat.h;
    const c = c2.getContext('2d');
    const img = c.createImageData(hat.w, hat.h);
    for(let y2=0;y2<hat.h;y2++){
      for(let x2=0;x2<hat.w;x2++){
        const ch = hat.map[y2] && hat.map[y2][x2];
        if(!ch || ch === '.') continue;
        let hex;
        if(ch === 'X') hex = hat.colors[0];
        else if(ch === 'Y') hex = hat.colors[1] || '#f4c842';
        else if(ch === 'F') hex = hat.colors[0] || '#e8743c';
        else if(ch === 'R') hex = hat.colors[2] || '#d2492a';
        else if(ch === 'G') hex = hat.colors[2] || '#c47f1a';
        else if(ch === 'O') hex = '#1a1018';
        else hex = '#ffffff';
        const i = (y2*hat.w + x2)*4;
        img.data[i]   = parseInt(hex.slice(1,3),16);
        img.data[i+1] = parseInt(hex.slice(3,5),16);
        img.data[i+2] = parseInt(hex.slice(5,7),16);
        img.data[i+3] = 255;
      }
    }
    c.putImageData(img, 0, 0);
    SpriteEngine.naraCache[cacheKey] = c2;
    cv = c2;
  }
  // v9.3: usa fw (frameW) y bl (baseline) recibidos como parámetros.
  const dx = Math.round(cx - (fw/2) * s) + hat.ox * s;
  const dy = Math.round(footY - bl * s) + hat.oy * s;
  ctx.save();
  ctx.drawImage(cv, dx, dy, hat.w * s, hat.h * s);
  ctx.restore();
}

// hex -> [r,g,b] (utilidad para overlays)
function hexToRgbArr(h){
  return [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)];
}
