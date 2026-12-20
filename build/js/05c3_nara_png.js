/* ============================================================
   EMO-SHIFT TRAVEL v9.1 — MÓDULO 5c3: MOTOR DE NARA (PNG/GIF)
   ------------------------------------------------------------
   v9.1 — Reemplaza al motor RLE por uno basado en PNG reales
   extraídos de los GIFs del autor (assets/char/*.png). Esto da
   animaciones suaves y sin titileo: cada estado mapea a un set
   de frames PNG east/west.

   ESTADOS -> PNG (animación + fps + loop):
     idle    : idle_east/west_00..03           (4 frames,  6 fps, loop)
     run     : run_east/west_00..07           (8 frames,  8 fps, loop)  ← 8fps = NO titila
     walk    : run (ralentizado x0.5)
     jump    : jump_east/west_00..07          (8 frames, 12 fps, no-loop) - sube/baja
     djump   : jump frames 4..7 (apex alto)
     fall    : jump frame 5/6 (bajada)
     crouch  : jump frames 0..2 (bajada a agachado) → se queda en frame 2
     hurt    : jump frame 7 (recuperación)
     wall    : jump frame 5 (pegado a pared)
     lookup  : idle frame 0
     interact: idle frame 1
     victory : jump frame 4 (apex)
     dash    : run frame 4 (lanzada) con tilt

   FUENTE DE FRAMES: assets/char/<anim>_<dir>_<nn>.png
   ============================================================ */
"use strict";

const NARA_PNG = {
  // Frame size (GIFs are 48x48)
  frameW: 48,
  frameH: 48,
  baseline: 38,        // Y del frame donde están los pies del personaje
  // Escala de dibujo: el personaje se dibuja a 1.15x (36px de alto vs 26px hitbox)
  drawScale: 1.15,

  // Catálogo de animaciones: para cada estado, [anim_source, fps, loop, n_frames]
  // anim_source = prefijo de archivo (idle, run, jump)
  // Si loop=false, al llegar al último frame se queda ahí.
  // v9.1 — 'walk' es 'run' a media velocidad (sin fps distinto: mismo fps
  //        pero ft = frame*0.5). Así al transitar walk→run NO hay salto de
  //        frame, solo se acelera suavemente (no "titila").
  // v9.4 — Compensación horizontal por frame: los PNG de IDLE tienen
  //        encuadres ligeramente distintos (el personaje está 1-2px
  //        más a la izquierda/derecha en algunos frames). Sin esto,
  //        el personaje "tiembla" horizontalmente al ciclo de respirar.
  //        Los offsets (en píxeles del PNG) son: avg_center - frame_center.
  //        Se aplican a `dx` DESPUÉS del cálculo base. Solo afecta a IDLE.
  // v9.5 — IDLE = ESTÁTICO: el usuario pidió que al estar quieto el
  //        personaje NO respire (un solo frame, sin animación). Cambiado
  //        a n=1, loop=false. Los 4 frames del GIF siguen disponibles
  //        para lookup/interact si los queremos usar.
  anims: {
    idle:     { src: 'idle', fps: 1,  loop: false, n: 1 },                  // ESTÁTICO (1 frame)
    run:      { src: 'run',  fps: 8,  loop: true,  n: 8 },                 // solo lateral (GIF sin bob)
    walk:     { src: 'run',  fps: 8,  loop: true,  n: 8, frameScale: 0.5 },// trote = run a ½ velocidad
    jump:     { src: 'jump', fps: 12, loop: false, n: 8 },                 // movimiento en eje Y
    djump:    { src: 'jump', fps: 14, loop: false, n: 4, frameOffset: 4 },// ápex alto
    fall:     { src: 'jump', fps: 6,  loop: true,  n: 3, frameOffset: 5 }, // bajada
    crouch:   { src: 'jump', fps: 8,  loop: false, n: 3, frameOffset: 0, crouchLock: true },
              // crouch: usa jump frames 0,1,2 (baja a agachado). NO loopea: al
              // llegar al último frame (frame 2 = agachado completo) se queda ahí
              // mientras la flecha abajo siga pulsada. Al soltar vuelve a idle.
    hurt:     { src: 'jump', fps: 8,  loop: false, n: 1, frameOffset: 7 },
    wall:     { src: 'jump', fps: 6,  loop: true,  n: 1, frameOffset: 5 },
    lookup:   { src: 'idle', fps: 1,  loop: false, n: 1, frameOffset: 0 },
    interact: { src: 'idle', fps: 4,  loop: true,  n: 2, frameOffset: 0 },
    victory:  { src: 'jump', fps: 6,  loop: true,  n: 1, frameOffset: 4 },
    dash:     { src: 'run',  fps: 16, loop: true,  n: 4, frameOffset: 4 },
  },

  // v9.4 — Offsets horizontales por frame (en píxeles del PNG).
  // Compensan que cada PNG de IDLE tiene el personaje ligeramente
  // desplazado (±1-2px). Sin esto, el personaje "tiembla" al respirar.
  // Calculados como: avg_center_x - frame_center_x.
  //   idle east centers: 23, 22, 21.5, 22.5 → avg 22.25
  //   idle west centers: 24, 25, 25, 25    → avg 24.75
  // Solo se aplican a animaciones con src='idle' para no alterar
  // run/jump (donde el movimiento horizontal es parte de la pose).
  frameHOffsets: {
    'idle|east|0': -0.75,   // center=23, want 22.25 → shift left 0.75
    'idle|east|1':  0.25,   // center=22, want 22.25 → shift right 0.25
    'idle|east|2':  0.75,   // center=21.5, want 22.25 → shift right 0.75
    'idle|east|3': -0.25,   // center=22.5, want 22.25 → shift left 0.25
    'idle|west|0':  0.75,   // center=24, want 24.75 → shift right 0.75
    'idle|west|1': -0.25,   // center=25, want 24.75 → shift left 0.25
    'idle|west|2': -0.25,
    'idle|west|3': -0.25,
  },

  // Caché de Image() ya cargados (clave: src|dir|nn)
  imgCache: {},
  loaded: false,
  pending: 0,

  // Carga asíncrona de TODOS los PNGs al arranque. El render sigue
  // funcionando: si la imagen aún no está cargada, no dibuja nada
  // (la caché RLE sigue siendo válida para los gorros).
  preload(){
    if(this.loaded) return;
    const sources = ['idle','run','jump'];
    const dirs = ['east','west'];
    for(const s of sources){
      // Idle cuenta con 4 PNG; run y jump cuentan con 8. Evita solicitudes
      // a idle_04..07 que no existen y no intervienen en las poses usadas.
      const frameCount = s === 'idle' ? 4 : 8;
      for(const d of dirs){
        for(let i=0;i<frameCount;i++){
          const path = `assets/char/${s}_${d}_${String(i).padStart(2,'0')}.png`;
          const img = new Image();
          this.imgCache[`${s}|${d}|${i}`] = img;
          this.pending++;
          img.onload = img.onerror = () => { this.pending--; };
          img.src = path;
        }
      }
    }
    // idle solo tiene 4 frames; los del 4-7 darán 404 (silenciados por onerror)
    this.loaded = true;
  },

  // Obtiene la Image cargada para (anim source, dir, frameIndex).
  // Devuelve null si no existe o no se ha cargado aún.
  getImage(src, dir, fi){
    const key = `${src}|${dir}|${fi}`;
    const img = this.imgCache[key];
    if(!img || !img.complete || img.naturalWidth === 0) return null;
    return img;
  },

  // Tiñe cabello (por emoción), abrigo/atuendo y bufanda (por personalización) sobre el PNG real.
  tintedCache: {},
  _OUTFIT_RGB: {
    longcoat:    { coat:[62,74,98],   coatSh:[36,44,62] },
    shortjacket: { coat:[128,72,58],  coatSh:[78,42,36] },
    vest:        { coat:[92,108,82],  coatSh:[54,66,50] },
    hoodie:      { coat:[74,96,118],  coatSh:[44,58,76] },
    berry:       { coat:[134,62,84],  coatSh:[82,36,52] },
    station:     { coat:[58,78,86],   coatSh:[32,46,52] },
    starnight:   { coat:[48,46,84],   coatSh:[26,24,52] },
  },
  _SCARF_RGB: {
    red:    [206,86,72],
    blue:   [92,162,196],
    green:  [104,168,116],
    gold:   [224,188,104],
    purple: [158,128,196],
    winter: [224,232,238],
  },
  getEmotionImage(img, src, dir, fi, emotion, acc){
    const outfitId = (acc && acc.outfit && acc.outfit !== 'standard') ? acc.outfit : 'standard';
    const scarfId  = (acc && acc.scarf  && acc.scarf  !== 'default')  ? acc.scarf  : 'default';
    const key = `${src}|${dir}|${fi}|${emotion}|${outfitId}|${scarfId}`;
    if(this.tintedCache[key]) return this.tintedCache[key];
    const cv = document.createElement('canvas');
    cv.width = this.frameW; cv.height = this.frameH;
    const cc = cv.getContext('2d', {willReadFrequently:true});
    let frame;
    try { cc.drawImage(img, 0, 0); frame=cc.getImageData(0, 0, cv.width, cv.height); }
    catch(e){ this.tintedCache[key]=img; return img; }
    const P = PALETTES[emotion] || PALETTES.ira;
    const rgb = hex => hex.match(/[\da-f]{2}/gi).map(v=>parseInt(v,16));
    const main = rgb(P.hair), shade = rgb(P.hairSh);
    const outPal = this._OUTFIT_RGB[outfitId] || null;
    const scCol = this._SCARF_RGB[scarfId] || null;
    for(let y=0; y<cv.height; y++) for(let x=0; x<cv.width; x++){
      const i=(y*cv.width+x)*4, a=frame.data[i+3];
      if(!a) continue;
      const r=frame.data[i], g=frame.data[i+1], b=frame.data[i+2];
      // Cabello (zona superior)
      if(y < 21 && r>g*1.35 && r>b*1.3 && r-g>35){
        const c=(r+g+b)/3 < 100 ? shade : main;
        frame.data[i]=c[0]; frame.data[i+1]=c[1]; frame.data[i+2]=c[2];
      } else if(scCol && y >= 17 && y <= 24 && r > 120 && r > b * 1.15 && Math.abs(r - g) > 25){
        // Bufanda alrededor del cuello
        const luma = (r+g+b)/3;
        const k = luma < 110 ? 0.68 : 1.0;
        frame.data[i]=Math.min(255,Math.round(scCol[0]*k));
        frame.data[i+1]=Math.min(255,Math.round(scCol[1]*k));
        frame.data[i+2]=Math.min(255,Math.round(scCol[2]*k));
      } else if(outPal && y >= 21 && y <= 34 && b >= r * 0.9 && (r+g+b)/3 > 38 && (r+g+b)/3 < 190){
        // Abrigo/chaqueta del torso
        const c = (r+g+b)/3 < 95 ? outPal.coatSh : outPal.coat;
        frame.data[i]=c[0]; frame.data[i+1]=c[1]; frame.data[i+2]=c[2];
      }
    }
    cc.putImageData(frame,0,0);
    this.tintedCache[key]=cv;
    return cv;
  },
  // Dibuja accesorios de cabeza anclados exactamente a la coronilla real del PNG (sin flotar)
  drawAnchoredHat(ctx, cx, footY, hatId, emotion, s, state){
    const crownY = Math.round(footY - (state === 'crouch' ? 19 : 26) * s);
    const p = Math.max(1, Math.round(s));
    const P = PALETTES[emotion] || PALETTES.ira;
    ctx.save();
    if(hatId === 'cap'){
      ctx.fillStyle = '#2d3d4a';
      ctx.fillRect(cx - 6*p, crownY - 2*p, 12*p, 3*p);
      ctx.fillStyle = '#dfbf7b';
      ctx.fillRect(cx - 5*p, crownY - 3*p, 10*p, 1*p);
      ctx.fillStyle = '#1b262e';
      ctx.fillRect(cx - 2*p, crownY, 10*p, 1*p);
    } else if(hatId === 'beanie'){
      ctx.fillStyle = P.trim || '#c97b59';
      ctx.fillRect(cx - 6*p, crownY - 3*p, 12*p, 4*p);
      ctx.fillStyle = '#efe6d2';
      ctx.fillRect(cx - 6*p, crownY, 12*p, 1*p);
      ctx.fillRect(cx - 1*p, crownY - 5*p, 3*p, 2*p);
    } else if(hatId === 'flower'){
      ctx.fillStyle = '#6ea082';
      ctx.fillRect(cx + 2*p, crownY - 1*p, 3*p, 2*p);
      ctx.fillStyle = '#e59a8e';
      ctx.fillRect(cx + 3*p, crownY - 4*p, 3*p, 3*p);
      ctx.fillStyle = '#f2d388';
      ctx.fillRect(cx + 4*p, crownY - 3*p, 1*p, 1*p);
    } else if(hatId === 'crown'){
      ctx.fillStyle = '#dfbf7b';
      ctx.fillRect(cx - 5*p, crownY - 2*p, 10*p, 2*p);
      ctx.fillRect(cx - 5*p, crownY - 4*p, 2*p, 2*p);
      ctx.fillRect(cx - 1*p, crownY - 5*p, 2*p, 3*p);
      ctx.fillRect(cx + 3*p, crownY - 4*p, 2*p, 2*p);
      ctx.fillStyle = '#d67e67';
      ctx.fillRect(cx - 1*p, crownY - 2*p, 2*p, 1*p);
    } else if(hatId === 'halo'){
      ctx.strokeStyle = '#f0dba0';
      ctx.lineWidth = Math.max(1, p);
      ctx.beginPath();
      ctx.ellipse(cx, crownY - 5*p, 6*p, 2*p, 0, 0, Math.PI*2);
      ctx.stroke();
    }
    ctx.restore();
  },

  flashCache: {},
  getFlashImage(img, src, dir, fi, flashColor){
    const col = flashColor || '#fff5dc';
    const key = `${src}|${dir}|${fi}|${col}`;
    if(this.flashCache[key]) return this.flashCache[key];
    const cv = document.createElement('canvas');
    cv.width = this.frameW; cv.height = this.frameH;
    const cc = cv.getContext('2d');
    try {
      cc.drawImage(img, 0, 0);
      cc.globalCompositeOperation = 'source-atop';
      cc.fillStyle = col;
      cc.fillRect(0, 0, cv.width, cv.height);
      cc.globalCompositeOperation = 'source-over';
    } catch(e){
      this.flashCache[key] = null;
      return null;
    }
    this.flashCache[key] = cv;
    return cv;
  },

  // ===== Resolución de estado -> animación =====
  // Mismo contrato que la drawNara original para que 14_render siga
  // funcionando sin tocarla:
  //   tryDraw(ctx, x, y, state, frame, emotion, facing, alpha, scale, acc, fx)
  // x,y = esquina sup-izq del hitbox (18x26); frame = animTime o runCycle
  // Devuelve true si dibujó, false si el frame PNG aún no está cargado
  // (el caller puede caer al motor RLE original).
  tryDraw(ctx, x, y, state, frame, emotion, facing, alpha=1, scale=1, acc=null, fx=null){
    // Precarga si no se ha hecho
    if(!this.loaded) this.preload();

    let anim = this.anims[state] || this.anims.idle;
    let ft = frame;

    // Mapeos de estados como en la v9.0 original
    if(state === 'walk'){ anim = this.anims.walk; }
    else if(state === 'djump'){ anim = this.anims.djump; }
    else if(state === 'run'){ anim = this.anims.run; }

    // v9.1: frameScale permite que 'walk' sea 'run' a velocidad reducida
    // sin saltos de frame al transitar walk→run (no titila).
    if(anim.frameScale) ft = ft * anim.frameScale;

    const dir = facing < 0 ? 'west' : 'east';
    const frameOffset = anim.frameOffset || 0;
    const n = anim.n;

    // Cálculo del índice de frame
    let fi = Math.floor(ft * anim.fps / 60);
    if(anim.loop){
      fi = ((fi % n) + n) % n;
    } else {
      // NO loopea: se queda en el último frame al terminar
      fi = Math.min(n - 1, Math.max(0, fi));
    }
    fi += frameOffset;

    const img = this.getImage(anim.src, dir, fi);
    if(!img){
      // Imagen no cargada aún: avisa al caller para que caiga al RLE
      return false;
    }

    // ===== Anclaje: pies del hitbox <-> pies del frame =====
    // v9.5 FIX CRÍTICO (crouch hundido): cuando el jugador se agacha,
    // p.h pasa a CFG.CROUCH_H (16) en vez de STAND_H (26), y p.y sube
    // 10px para que los pies se queden en la misma línea. PERO el
    // render usaba SIEMPRE NARA_HITBOX_H (26) para calcular footY,
    // así que dibujaba los pies del sprite 10px POR DEBAJO del suelo.
    // Ahora: si el estado es 'crouch', usar CROUCH_H; si no, STAND_H.
    // Así los pies del sprite se quedan en la línea inicial del suelo.
    const s = this.drawScale * (scale || 1);
    const drawW = this.frameW * s;
    const drawH = this.frameH * s;
    const cx = x + (NARA_HITBOX_W/2) * (scale || 1);     // centro horizontal del hitbox
    const hitH = (state === 'crouch') ? (CFG.CROUCH_H || 16) : NARA_HITBOX_H;
    const footY = y + hitH * (scale || 1);               // línea de los pies (abajo del hitbox)
    let dx = cx - drawW/2;
    const dy = footY - this.baseline * s;

    // v9.4 — Compensación horizontal por frame (solo idle).
    // Evita que el personaje "tiemble" al ciclar entre los 4 frames
    // de respirar: cada PNG tiene el contenido 1-2px desplazado.
    // v9.5 — Como IDLE ahora es estático (1 frame), la compensación
    // ya casi no se aplica, pero se mantiene por si lookup/interact
    // usan varios frames del src='idle'.
    const hOffsetKey = `${anim.src}|${dir}|${fi - frameOffset}`;
    const hOffset = this.frameHOffsets[hOffsetKey];
    if(hOffset) dx += hOffset * s;

    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.imageSmoothingEnabled = false;     // píxeles nítidos

    // ===== Squash & stretch anclado a los pies (game feel) =====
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

    const colored = this.getEmotionImage(img, anim.src, dir, fi, emotion, acc);
    ctx.drawImage(colored, dx, dy, drawW, drawH);
    if(fx && fx.hitFlashColor && fx.hitFlashAlpha > 0){
      const flashCv = this.getFlashImage(colored, anim.src, dir, fi, fx.hitFlashColor);
      if(flashCv){
        ctx.save();
        ctx.globalAlpha *= Math.min(1, fx.hitFlashAlpha);
        ctx.drawImage(flashCv, dx, dy, drawW, drawH);
        ctx.restore();
      }
    }

    // Gorro anclado con precisión a la coronilla real del PNG (sin flotar)
    if(acc && acc.hat && acc.hat !== 'none'){
      this.drawAnchoredHat(ctx, cx, footY, acc.hat, emotion, s, state);
    }

    ctx.restore();
    return true;
  }
};

// ============================================================
// OVERRIDE de la drawNara global: si los PNGs están cargados, los
// usa; si no (p. ej. preview de personalización en el arranque),
// cae al motor RLE original.
//
// v9.3 FIX CRÍTICO (auditoría): el alias anterior apuntaba a
// `drawNara`, que JS resuelve en tiempo de ejecución al ÚLTIMO
// valor del nombre global. Como este mismo archivo redefine
// `drawNara`, el alias acababa apuntando a la nueva función PNG
// → cuando un PNG no cargaba, el fallback se llamaba a sí mismo
// (recursión infinita). Ahora el alias apunta a `drawNaraRLE`,
// que es un nombre exclusivo del motor RLE (05c2_sprite_engine.js)
// y no se reemplaza nunca.
// ============================================================
const _originalDrawNaraRLE = drawNaraRLE;   // alias seguro (no recursivo)

function drawNara(ctx, x, y, state, frame, emotion, facing, alpha, scale, accessory, fx){
  // Si el motor PNG está listo Y la imagen específica del frame
  // pedido está cargada, la usa. Si no, cae al motor RLE original
  // (que pinta aunque sea con colores genéricos — mejor que nada).
  if(NARA_PNG.loaded){
    const ok = NARA_PNG.tryDraw(ctx, x, y, state, frame, emotion, facing,
                                alpha == null ? 1 : alpha,
                                scale == null ? 1 : scale,
                                accessory, fx);
    if(ok) return;
  }
  // Fallback: motor RLE original (mientras cargan los PNGs, o si la
  // imagen específica del frame aún no está disponible).
  // v9.3: usa drawNaraRLE (alias seguro) en vez de drawNara.
  return _originalDrawNaraRLE(ctx, x, y, state, frame, emotion, facing, alpha, scale, accessory, fx);
}

// Arranca la precarga de PNGs inmediatamente
NARA_PNG.preload();
