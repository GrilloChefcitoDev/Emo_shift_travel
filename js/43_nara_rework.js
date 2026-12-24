/* ============================================================
   EMO-SHIFT TRAVEL — MÓDULO 43: NARA v2 (PIXEL ART 64x64 +
   SISTEMA UNIFICADO DE ANCLAJES, CAPAS, ATUENDOS Y OBJETOS)
   ------------------------------------------------------------
   • Celda maestra 64x64 con origen raíz único (root = 32, 58)
     y 19 estados animados con anclajes anatómicos por frame
     exportados desde tools/build_nara_v2.mjs (js/43a_nara_atlas.js).
   • Separación estricta entre hitbox física (18x26 / 18x16) y
     renderizado visual (drawScale = 0.85 -> 39px de pie).
   • Todas las capas (espalda, cuerpo+atuendo, flash, objeto en
     mano, accesorio de cabeza) comparten la MISMA transformación
     raíz (squash/stretch/tilt/facing) -> 0 flotación, 0 desfase.
   • 8 atuendos con variaciones reales de silueta/detalles +
     7 bufandas + 4 emociones de cabello preservando sombreado
     4-tonos Terraria x Voxel 2D.
   ============================================================ */
"use strict";

const NARA_V2_ASSETS = {
  sheet: null,
  portrait: null,
  acc: {},
  obj: {},
  icons: {},
  loaded: false,
  readyCount: 0,

  ACC_IDS: ['cap', 'beanie', 'flower', 'crown', 'halo', 'backpack'],
  OBJ_IDS: ['cassette', 'potion', 'shield', 'lantern', 'note'],
  ICON_IDS: [
    'cap', 'beanie', 'flower', 'crown', 'halo', 'backpack',
    'cassette', 'potion', 'shield', 'lantern', 'note',
    'standard', 'longcoat', 'shortjacket', 'vest', 'hoodie', 'berry', 'station', 'starnight',
    'default', 'red', 'blue', 'green', 'gold', 'purple', 'winter',
  ],

  preload(basePrefix = '') {
    if (this.loaded) return;
    const pfx = basePrefix || '';
    const load = (src) => {
      const img = new Image();
      img.onload = () => { this.readyCount++; };
      img.src = pfx + src;
      return img;
    };
    const ver = '?v=3.4';
    this.sheet = load('assets/char/nara_v2/nara_master_sheet.png' + ver);
    this.portrait = load('assets/char/nara_v2/nara_portrait.png' + ver);
    for (const id of this.ACC_IDS) {
      this.acc[id] = load(`assets/char/nara_v2/accessories/${id}.png` + ver);
    }
    for (const id of this.OBJ_IDS) {
      this.obj[id] = load(`assets/char/nara_v2/objects/${id}.png` + ver);
    }
    for (const id of this.ICON_IDS) {
      this.icons[id] = load(`assets/char/nara_v2/icons/${id}.png` + ver);
    }
    this.loaded = true;
  },

  isReady(img) {
    return !!(img && img.complete && img.naturalWidth > 0);
  },

  getAcc(id) {
    if (!this.loaded) this.preload();
    const img = this.acc[id];
    return this.isReady(img) ? img : null;
  },

  getObj(id) {
    if (!this.loaded) this.preload();
    const img = this.obj[id];
    return this.isReady(img) ? img : null;
  },

  getIcon(id) {
    if (!this.loaded) this.preload();
    const img = this.icons[id];
    return this.isReady(img) ? img : null;
  },
};

// Compatibilidad con referencias antiguas de QA / módulos
const NARA_ACC_PNG = {
  ids: ['cap', 'beanie', 'flower', 'crown', 'halo'],
  get(id) { return NARA_V2_ASSETS.getAcc(id); },
  preload() { NARA_V2_ASSETS.preload(); },
};

const NaraRework = {
  _styledCache: {},
  _flashCache: {},

  // Rampas 4-tonos con hue-shifting (Terraria x Voxel 2D) para cabello por emoción
  _HAIR_RAMPS: {
    ira:     [[77,29,34],   [142,54,44],  [199,90,60],  [234,142,92]],
    calma:   [[28,54,74],   [50,96,118],  [86,148,166], [146,202,212]],
    miedo:   [[44,35,70],   [84,70,120],  [132,112,168],[186,168,216]],
    alegria: [[50,64,34],   [92,115,54],  [144,168,80], [202,216,124]],
  },

  // Rampas 4-tonos para las 7 bufandas
  _SCARF_RAMPS: {
    red:    [[96,26,34],  [158,48,48],  [214,88,72],  [244,142,114]],
    blue:   [[28,48,78],  [56,96,138],  [96,154,196], [156,206,232]],
    green:  [[30,60,44],  [58,108,74],  [104,164,112],[162,210,156]],
    gold:   [[94,64,24],  [158,116,44], [220,180,88], [248,224,148]],
    purple: [[52,34,76],  [98,70,136],  [156,122,196],[208,182,234]],
    winter: [[86,98,116], [148,164,182],[214,224,234],[246,250,255]],
  },

  // Rampas 4-tonos para los 8 atuendos (cada uno añade además detalles estructurales de silueta)
  _OUTFIT_RAMPS: {
    standard:    null, // Conserva el abrigo pizarra-verde azulado maestro original
    longcoat:    [[24,30,46],  [44,54,78],   [68,84,112],  [104,124,154]],
    shortjacket: [[64,28,28],  [108,52,44],  [154,82,64],  [196,122,94]],
    vest:        [[36,48,36],  [64,82,60],   [98,120,86],  [140,162,120]],
    hoodie:      [[30,42,60],  [54,74,98],   [84,112,140], [126,156,184]],
    berry:       [[66,24,42],  [112,42,68],  [156,68,96],  [202,110,136]],
    station:     [[20,34,42],  [36,58,70],   [58,88,102],  [94,128,142]],
    starnight:   [[20,18,44],  [38,34,78],   [64,58,118],  [106,98,166]],
  },

  getAtlas() {
    return window.NARA_V2_ATLAS || null;
  },

  // Mapea luminosidad [0..1] a una rampa de 4 tonos con interpolación limpia
  _sampleRamp(ramp, t) {
    const c = Math.max(0, Math.min(1, t)) * 3;
    const i = Math.min(2, Math.floor(c));
    const f = c - i;
    const a = ramp[i], b = ramp[i + 1];
    return [
      Math.round(a[0] + (b[0] - a[0]) * f),
      Math.round(a[1] + (b[1] - a[1]) * f),
      Math.round(a[2] + (b[2] - a[2]) * f),
    ];
  },

  // Resuelve qué frame del atlas corresponde a (state, frameTime) de forma segura (sin NaN ni índices fuera de rango)
  resolveFrame(state, frameTime) {
    const atlas = this.getAtlas();
    if (!atlas || !atlas.animations || !atlas.frames) return null;
    const rawState = (typeof state === 'string' && state) ? state : 'idle';
    // Estados de agua dedicados: 'float' (flotación serena en Calma) y 'swim' (sumergida)
    const mappedState = (rawState === 'float') ? 'idle' : (rawState === 'swim' ? 'fall' : rawState);
    const anim = atlas.animations[mappedState] || atlas.animations.idle;
    if (!anim || !Array.isArray(anim.frames) || anim.frames.length === 0) return null;
    const list = anim.frames;
    const safeTime = Number.isFinite(frameTime) ? Math.max(0, frameTime) : 0;
    const safeFps = Number.isFinite(anim.fps) && anim.fps > 0 ? anim.fps : 6;
    const rawIdx = Math.floor(safeTime * safeFps / 60);
    const idx = anim.loop
      ? ((rawIdx % list.length) + list.length) % list.length
      : Math.max(0, Math.min(list.length - 1, rawIdx));
    const name = list[idx];
    const meta = atlas.frames[name] || atlas.frames.idle_0;
    if (!meta) return null;
    return { name: atlas.frames[name] ? name : 'idle_0', meta, anim, idx };
  },

  // Dibuja detalles estructurales reales de silueta por atuendo dentro de la celda 64x64
  _drawOutfitSilhouetteDetails(cc, meta, outfitId) {
    if (!outfitId || outfitId === 'standard' || !meta || !meta.anchors) return;
    const a = meta.anchors;
    const tx = a.torso.x, ty = a.torso.y;
    const nx = a.neck.x, ny = a.neck.y;
    const bx = a.back.x, by = a.back.y;
    const px = a.pelvis.x, py = a.pelvis.y;

    if (outfitId === 'hoodie') {
      // Capucha plegada descansando en la nuca/espalda + bolsillo frontal
      cc.fillStyle = '#141824';
      cc.fillRect(bx - 3, ny - 1, 7, 6);
      cc.fillStyle = '#547498';
      cc.fillRect(bx - 2, ny, 5, 4);
      cc.fillStyle = '#7e9cb8';
      cc.fillRect(bx - 2, ny, 4, 1);
      // Cordones crema en el pecho
      cc.fillStyle = '#f2e6cf';
      cc.fillRect(tx + 1, ny + 3, 1, 4);
      cc.fillRect(tx + 3, ny + 3, 1, 4);
    } else if (outfitId === 'station') {
      // Charreteras doradas de uniforme de estación + doble fila de botones de latón
      cc.fillStyle = '#141824';
      cc.fillRect(bx + 1, ny + 1, 5, 3);
      cc.fillStyle = '#e5c16c';
      cc.fillRect(bx + 2, ny + 2, 3, 1);
      cc.fillRect(tx, ty - 1, 1, 1);
      cc.fillRect(tx + 3, ty - 1, 1, 1);
      cc.fillRect(tx, ty + 2, 1, 1);
      cc.fillRect(tx + 3, ty + 2, 1, 1);
    } else if (outfitId === 'starnight') {
      // Estrellas doradas sutiles en el abrigo + ribete astral en el bajo
      cc.fillStyle = '#f7e5a8';
      cc.fillRect(tx - 2, ty + 1, 1, 1);
      cc.fillRect(tx + 2, ty + 3, 1, 1);
      cc.fillRect(bx + 2, ty + 4, 1, 1);
      cc.fillStyle = '#d8b25c';
      cc.fillRect(px - 5, py + 1, 10, 1);
    } else if (outfitId === 'longcoat') {
      // Faldón alargado del abrigo detrás/bajo la cadera + botones de latón
      cc.fillStyle = '#141824';
      cc.fillRect(px - 7, py, 5, 5);
      cc.fillStyle = '#2c364e';
      cc.fillRect(px - 6, py, 4, 4);
      cc.fillStyle = '#445470';
      cc.fillRect(px - 5, py, 2, 3);
      cc.fillStyle = '#d8b25c';
      cc.fillRect(tx + 1, ty, 1, 1);
      cc.fillRect(tx + 1, ty + 3, 1, 1);
    } else if (outfitId === 'shortjacket') {
      // Puño y cintura elástica crema de chaqueta bomber corta
      cc.fillStyle = '#e5d4b6';
      cc.fillRect(px - 5, py - 2, 10, 1);
      cc.fillStyle = '#d8b25c';
      cc.fillRect(tx + 2, ty - 1, 1, 4);
    } else if (outfitId === 'berry') {
      // Lazo crema en la cintura y vuelo plisado de vestido baya
      cc.fillStyle = '#f2e4c8';
      cc.fillRect(px - 4, py - 2, 9, 2);
      cc.fillStyle = '#702a44';
      cc.fillRect(px - 6, py, 12, 3);
      cc.fillStyle = '#9c4460';
      cc.fillRect(px - 4, py, 3, 2);
      cc.fillRect(px + 1, py, 3, 2);
    } else if (outfitId === 'vest') {
      // Mangas crema remangadas contrastando con el chaleco verde oliva
      cc.fillStyle = '#f2e6cf';
      cc.fillRect(a.handFront.x - 2, a.handFront.y - 3, 3, 3);
      cc.fillRect(a.handBack.x - 1, a.handBack.y - 3, 3, 3);
    }
  },

  // Genera y cachea el frame 64x64 con tinte semántico 4-tonos de emoción, atuendo y bufanda
  getStyledFrame(frameName, meta, emotion, acc) {
    const sh = NARA_V2_ASSETS.sheet;
    if (!NARA_V2_ASSETS.isReady(sh) || !meta) return null;
    // Guardia crítica anti-desaparición: nunca recortar fuera de los límites reales de la hoja
    if (meta.x < 0 || meta.y < 0 || meta.x + meta.w > sh.naturalWidth || meta.y + meta.h > sh.naturalHeight) {
      if (typeof window !== 'undefined' && window.DEBUG_NARA) {
        console.warn('[NaraRework] Frame fuera de rango en spritesheet:', frameName, meta, sh.naturalWidth, sh.naturalHeight);
      }
      return null;
    }
    const em = this._HAIR_RAMPS[emotion] ? emotion : 'ira';
    const outfitId = (acc && acc.outfit && acc.outfit !== 'standard') ? acc.outfit : 'standard';
    const scarfId = (acc && acc.scarf && acc.scarf !== 'default') ? acc.scarf : 'default';
    const key = `${frameName}|${em}|${outfitId}|${scarfId}`;
    if (this._styledCache[key]) return this._styledCache[key];

    const cv = document.createElement('canvas');
    cv.width = meta.w; cv.height = meta.h;
    const cc = cv.getContext('2d', { willReadFrequently: true });
    cc.imageSmoothingEnabled = false;
    cc.drawImage(sh, meta.x, meta.y, meta.w, meta.h, 0, 0, meta.w, meta.h);

    // Si es Ira + standard + default, solo aplicamos un matiz sutil de emoción si no es ira
    const needsPixelPass = (em !== 'ira') || (outfitId !== 'standard') || (scarfId !== 'default');
    if (needsPixelPass) {
      const img = cc.getImageData(0, 0, meta.w, meta.h);
      const d = img.data;
      const hairRamp = this._HAIR_RAMPS[em];
      const scarfRamp = (scarfId !== 'default' && this._SCARF_RAMPS[scarfId])
        ? this._SCARF_RAMPS[scarfId]
        : (em === 'ira' ? null : this._HAIR_RAMPS[em]);
      const outfitRamp = this._OUTFIT_RAMPS[outfitId] || null;
      const neckY = meta.anchors ? meta.anchors.neck.y : 29;
      const pelvisY = meta.anchors ? meta.anchors.pelvis.y : 44;

      for (let y = 0; y < meta.h; y++) {
        for (let x = 0; x < meta.w; x++) {
          const i = (y * meta.w + x) * 4;
          if (d[i + 3] < 128) continue;
          const r = d[i], g = d[i + 1], b = d[i + 2];
          const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

          // Proteger contornos muy oscuros (#141824) y ojos/piel
          if (luma < 0.14) continue;
          const isSkin = (r > 195 && g > 140 && b > 100 && r > g && g > b && (r - b) > 35 && (r - b) < 115);
          if (isSkin) continue;

          // 1) Bufanda coral-terracota (zona cuello y cola flotante trasera)
          const isScarf = (r > 145 && g > 50 && g < 138 && b > 42 && b < 118 && r > g * 1.42 && y >= neckY - 5 && y <= pelvisY + 2);
          if (isScarf && scarfRamp) {
            const t = Math.max(0, Math.min(1, (luma - 0.22) / 0.52));
            const c = this._sampleRamp(scarfRamp, t);
            d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2];
            continue;
          }

          // 2) Cabello castaño en capas (zona superior por encima del pecho, excluye botas/bolso)
          const isHair = (y <= neckY + 3 && r > g * 1.15 && r > b * 1.35 && r > 62 && b < 115 && !isScarf);
          if (isHair && em !== 'ira' && hairRamp) {
            const t = Math.max(0, Math.min(1, (luma - 0.16) / 0.54));
            const c = this._sampleRamp(hairRamp, t);
            d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2];
            continue;
          }

          // 3) Abrigo / chaqueta pizarra-verde azulado (zona torso)
          const isCoat = (outfitRamp && y >= neckY - 1 && y <= pelvisY + 4 && b > r + 6 && g > r + 2 && b > 52);
          if (isCoat) {
            const t = Math.max(0, Math.min(1, (luma - 0.16) / 0.48));
            const c = this._sampleRamp(outfitRamp, t);
            d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2];
            continue;
          }
        }
      }
      cc.putImageData(img, 0, 0);
    }

    // Aplicar detalles estructurales reales de silueta del atuendo
    this._drawOutfitSilhouetteDetails(cc, meta, outfitId);

    this._styledCache[key] = cv;
    return cv;
  },

  getFlashFrame(styledCv, key, color) {
    const fkey = `${key}|${color}`;
    if (this._flashCache[fkey]) return this._flashCache[fkey];
    const cv = document.createElement('canvas');
    cv.width = styledCv.width; cv.height = styledCv.height;
    const cc = cv.getContext('2d');
    cc.drawImage(styledCv, 0, 0);
    cc.globalCompositeOperation = 'source-atop';
    cc.fillStyle = color;
    cc.fillRect(0, 0, cv.width, cv.height);
    this._flashCache[fkey] = cv;
    return cv;
  },

  // Perfiles centralizados de equipamiento (anclaje, pivote, capa y ajustes por pose — compartidos entre preview y gameplay)
  EQUIPMENT_PROFILES: {
    accessories: {
      backpack: { w: 12, h: 17, pivotX: 11, pivotY: 8,  anchor: 'back', layer: 'behind_body', offsetX: 3,  offsetY: -1, hasStrap: true },
      cap:      { w: 22, h: 14, pivotX: 10, pivotY: 11, anchor: 'head', layer: 'over_head',   offsetX: 1,  offsetY: 4 },
      beanie:   { w: 18, h: 12, pivotX: 9,  pivotY: 10, anchor: 'head', layer: 'over_head',   offsetX: 0,  offsetY: 5 },
      flower:   { w: 12, h: 12, pivotX: 6,  pivotY: 6,  anchor: 'head', layer: 'over_head',   offsetX: -5, offsetY: 5 },
      crown:    { w: 17, h: 12, pivotX: 9,  pivotY: 10, anchor: 'head', layer: 'over_head',   offsetX: 0,  offsetY: 3 },
      halo:     { w: 22, h: 9,  pivotX: 11, pivotY: 6,  anchor: 'head', layer: 'over_head',   offsetX: 0,  offsetY: -4 },
    },
    objects: {
      cassette: { w: 9,  h: 7,  pivotX: 4, pivotY: 4, anchor: 'handFront', layer: 'in_hand', offsetX: 1, offsetY: -1 },
      potion:   { w: 10, h: 13, pivotX: 5, pivotY: 7, anchor: 'handFront', layer: 'in_hand', offsetX: 1, offsetY: -1 },
      shield:   { w: 14, h: 16, pivotX: 7, pivotY: 8, anchor: 'handFront', layer: 'in_hand', offsetX: 1, offsetY: -1 },
      lantern:  { w: 10, h: 13, pivotX: 5, pivotY: 2, anchor: 'handFront', layer: 'in_hand', offsetX: 1, offsetY: -2 },
      note:     { w: 11, h: 9,  pivotX: 5, pivotY: 5, anchor: 'handFront', layer: 'in_hand', offsetX: 1, offsetY: -1 },
    },
  },

  getAccessorySpec(id, atlas) {
    return this.EQUIPMENT_PROFILES.accessories[id] || (atlas && atlas.accessories && atlas.accessories[id]) || null;
  },

  getObjectSpec(id, atlas) {
    return this.EQUIPMENT_PROFILES.objects[id] || (atlas && atlas.objects && atlas.objects[id]) || null;
  },

  // Movimiento secundario sutil y con peso físico para la mochila (sin vibración ni separación del cuerpo)
  _getBackpackMotion(state, frameTime) {
    const t = Number.isFinite(frameTime) ? frameTime : 0;
    if (state === 'run')  return { dx: 0,  dy: Math.round(Math.sin(t * 0.35) * 0.7), rot: 0.04 };
    if (state === 'walk') return { dx: 0,  dy: Math.round(Math.sin(t * 0.22) * 0.5), rot: 0.015 };
    if (state === 'dash') return { dx: -1, dy: 0, rot: 0.08 };
    if (state === 'land') return { dx: 0,  dy: 1, rot: 0.03 };
    if (state === 'jump' || state === 'ascend' || state === 'djump') return { dx: 0, dy: 1, rot: -0.02 };
    if (state === 'fall' || state === 'swim') return { dx: 0, dy: -1, rot: 0.02 };
    if (state === 'crouch') return { dx: 1, dy: 0, rot: 0.06 };
    return { dx: 0, dy: 0, rot: 0 };
  },

  // Correa intercalada (CAPA 2 — over_torso): une físicamente la mochila al hombro de Nara sin cruzar cuello ni rostro
  _drawBackpackStrap(ctx2, meta, state) {
    if (!meta || !meta.anchors) return;
    const a = meta.anchors;
    const tx = a.torso.x, ty = a.torso.y;
    const ny = a.neck.y;
    const isCrouch = (state === 'crouch');
    const isDash = (state === 'dash');
    const sx = tx - (isDash ? 2 : 3);
    const sy = Math.max(ny + 2, ty - 4);
    const len = isCrouch ? 5 : 7;

    ctx2.save();
    ctx2.imageSmoothingEnabled = false;
    // Correa de cuero siguiendo la curva del hombro hacia la axila (siempre debajo de la bufanda)
    for (let i = 0; i < len; i++) {
      const px = Math.round(sx + (i >= 4 ? -1 : 0));
      const py = Math.round(sy + i);
      ctx2.fillStyle = '#3d2219';
      ctx2.fillRect(px, py, 2, 1);
      ctx2.fillStyle = (i === 3) ? '#e8c468' : '#854c35'; // hebilla de latón a media altura
      ctx2.fillRect(px + 1, py, 1, 1);
    }
    ctx2.restore();
  },

  // Dibuja una pieza acoplada (accesorio u objeto) en coordenadas de celda 64x64 sobre su anclaje exacto
  _drawAttachedPiece(ctx2, img, spec, anchorPt, frameTime, id, extraMotion = null) {
    if (!img || !spec || !anchorPt) return;
    const bob = (id === 'halo')
      ? Math.sin((frameTime || 0) * 0.11) * 1.4
      : (id === 'lantern' ? Math.sin((frameTime || 0) * 0.08) * 0.5 : 0);

    const mx = extraMotion ? (extraMotion.dx || 0) : 0;
    const my = extraMotion ? (extraMotion.dy || 0) : 0;
    const mrot = extraMotion ? (extraMotion.rot || 0) : 0;

    const ax = anchorPt.x + (spec.offsetX || 0) + mx;
    const ay = anchorPt.y + (spec.offsetY || 0) + my + bob;
    const rot = (id === 'halo') ? 0 : ((anchorPt.rot || 0) + mrot);

    ctx2.save();
    ctx2.imageSmoothingEnabled = false;
    ctx2.translate(Math.round(ax), Math.round(ay));
    if (rot) ctx2.rotate(rot);

    // Destellos pixel-art nítidos (1-2px) en objetos luminosos — cero círculos borrosos ctx.arc
    if (id === 'halo' || id === 'lantern' || id === 'potion' || id === 'shield') {
      const t = Math.floor((frameTime || 0) * 0.16);
      const glintCol = id === 'lantern' ? '#fff3c4'
                     : id === 'potion'  ? '#aef5e8'
                     : id === 'shield'  ? '#e2d6ff'
                     : '#fff5cc';
      ctx2.fillStyle = glintCol;
      const gx = (t % 2 === 0) ? -spec.pivotX - 1 : spec.w - spec.pivotX;
      const gy = (id === 'lantern') ? 4 : -spec.pivotY + ((t % 3) - 1);
      ctx2.fillRect(Math.round(gx), Math.round(gy), 1, 1);
      if (id === 'halo') {
        ctx2.fillRect(Math.round(-gx * 0.7), Math.round(-spec.pivotY - 1), 2, 1);
      }
    }

    ctx2.drawImage(img, -spec.pivotX, -spec.pivotY, spec.w, spec.h);
    ctx2.restore();
  },

  // Resuelve qué objeto de mano mostrar automáticamente en gameplay (o forzado en preview)
  resolveHeldObject(state, acc, fx) {
    if (acc && acc.hand && acc.hand !== 'none') return acc.hand;
    if (fx && fx.heldObj) return fx.heldObj;
    if (state === 'talk') return 'cassette';
    if (state === 'interact') return 'note';
    if (typeof Game !== 'undefined' && Game.state === 'playing') {
      if (Game._naraHeldTimer > 0 && Game._naraHeldObj) return Game._naraHeldObj;
      if (Game.inventory && Game.inventory.shield > 0 && state !== 'crouch') return 'shield';
    }
    return null;
  },

  // Overlay técnico opcional (usado por tools/nara_preview.html y modo debug)
  _drawAnchorDebug(ctx2, meta, hitW, hitH, drawScale, atlas, acc = null) {
    const a = meta.anchors;
    ctx2.save();
    // Línea de suelo
    ctx2.fillStyle = 'rgba(100,220,255,0.65)';
    ctx2.fillRect(0, atlas.root.y, atlas.cellWidth, 1);
    // Hitbox física proyectada en espacio de celda
    const hW = hitW / atlas.drawScale;
    const hH = hitH / atlas.drawScale;
    ctx2.strokeStyle = 'rgba(255,110,110,0.85)';
    ctx2.lineWidth = 0.8;
    ctx2.strokeRect(atlas.root.x - hW / 2, atlas.root.y - hH, hW, hH);

    // Caja visual de la mochila / gorro equipados (solo en modo dev/QA)
    const backId = acc && acc.back && acc.back !== 'none' ? acc.back : null;
    const bkSpec = backId ? this.getAccessorySpec(backId, atlas) : null;
    if (bkSpec && a[bkSpec.anchor]) {
      const pt = a[bkSpec.anchor];
      ctx2.strokeStyle = 'rgba(98,212,232,0.9)';
      ctx2.strokeRect(pt.x + (bkSpec.offsetX || 0) - bkSpec.pivotX, pt.y + (bkSpec.offsetY || 0) - bkSpec.pivotY, bkSpec.w, bkSpec.h);
    }
    const hatId = acc && acc.hat && acc.hat !== 'none' ? acc.hat : null;
    const htSpec = hatId ? this.getAccessorySpec(hatId, atlas) : null;
    if (htSpec && a[htSpec.anchor]) {
      const pt = a[htSpec.anchor];
      ctx2.strokeStyle = 'rgba(245,210,107,0.9)';
      ctx2.strokeRect(pt.x + (htSpec.offsetX || 0) - htSpec.pivotX, pt.y + (htSpec.offsetY || 0) - htSpec.pivotY, htSpec.w, htSpec.h);
    }

    const pts = [
      ['root',      '#ff5c5c'],
      ['head',      '#f5d26b'],
      ['neck',      '#ff9e64'],
      ['torso',     '#b8a6d6'],
      ['back',      '#62d4e8'],
      ['waist',     '#d4a878'],
      ['handFront', '#7ae87a'],
      ['handBack',  '#45a86b'],
    ];
    for (const [k, col] of pts) {
      const pt = a[k];
      if (!pt) continue;
      ctx2.fillStyle = col;
      ctx2.fillRect(pt.x - 1, pt.y - 1, 3, 3);
    }
    ctx2.restore();
  },

  // Calcula la coordenada en pantalla/mundo de un anclaje anatómico de Player
  getWorldAnchor(p, anchorName) {
    const atlas = this.getAtlas();
    const cx = p.x + p.w / 2;
    const footY = p.y + p.h;
    if (!atlas) return { x: cx, y: footY - 18 };
    const animFrame = (p.state === 'run' || p.state === 'walk') ? p.runCycle
                    : (p.state === 'crouch' ? p.crouchFrame : p.animTime);
    const res = this.resolveFrame(p.state || 'idle', animFrame);
    const pt = res && res.meta && res.meta.anchors && res.meta.anchors[anchorName];
    if (!pt) return { x: cx, y: footY - 18 };
    const s = atlas.drawScale;
    const dir = p.facing < 0 ? -1 : 1;
    return {
      x: cx + (pt.x - atlas.root.x) * s * dir,
      y: footY + (pt.y - atlas.root.y) * s,
    };
  },

  // Renderizado maestro multicapa: TODO dentro de una única transformación raíz anclada en (cx, footY)
  _lastValidFrame: null,

  draw(ctx2, x, y, state, frame, emotion = 'ira', facing = 1, alpha = 1, scale = 1, acc = null, fx = null) {
    if (!ctx2 || !Number.isFinite(x) || !Number.isFinite(y)) return false;
    if (!NARA_V2_ASSETS.loaded) NARA_V2_ASSETS.preload();
    const atlas = this.getAtlas();
    const safeEmotion = this._HAIR_RAMPS[emotion] ? emotion : 'ira';
    const safeAlpha = Number.isFinite(alpha) ? Math.max(0, Math.min(1, alpha)) : 1;
    const safeScale = (Number.isFinite(scale) && scale > 0.01) ? scale : 1;
    const safeFacing = (facing < 0) ? -1 : 1;

    if (!atlas || !NARA_V2_ASSETS.isReady(NARA_V2_ASSETS.sheet)) {
      if (typeof NARA_PNG !== 'undefined' && typeof NARA_PNG._origTryDraw === 'function') {
        return NARA_PNG._origTryDraw(ctx2, x, y, state || 'idle', frame || 0, safeEmotion, safeFacing, safeAlpha, safeScale, acc, fx);
      }
      return false;
    }

    let res = this.resolveFrame(state || 'idle', frame || 0);
    let styled = res ? this.getStyledFrame(res.name, res.meta, safeEmotion, acc) : null;
    // Fallback seguro anti-desaparición: intentar idle_0 o último frame válido
    if (!styled && atlas.frames && atlas.frames.idle_0) {
      if (typeof window !== 'undefined' && window.DEBUG_NARA) {
        console.warn('[NaraRework] Fallback a idle_0 para estado:', state, 'frame:', frame);
      }
      res = { name: 'idle_0', meta: atlas.frames.idle_0, anim: atlas.animations.idle, idx: 0 };
      styled = this.getStyledFrame('idle_0', res.meta, safeEmotion, acc);
    }
    if (!styled && this._lastValidFrame) {
      res = this._lastValidFrame.res;
      styled = this._lastValidFrame.styled;
    }
    if (!styled || !res) return false;
    this._lastValidFrame = { res, styled };
    const { name: frameName, meta } = res;

    const hitW = (typeof NARA_HITBOX_W !== 'undefined') ? NARA_HITBOX_W : 18;
    const standH = (typeof NARA_HITBOX_H !== 'undefined') ? NARA_HITBOX_H : 26;
    const crouchH = (typeof CFG !== 'undefined' && CFG.CROUCH_H) ? CFG.CROUCH_H : 16;
    const hitH = (state === 'crouch') ? crouchH : standH;

    const sc = safeScale;
    const drawScale = atlas.drawScale * sc;
    const cx = Math.round(x + (hitW * sc) / 2);
    const footY = Math.round(y + hitH * sc);

    ctx2.save();
    ctx2.globalCompositeOperation = 'source-over';
    ctx2.filter = 'none';
    ctx2.globalAlpha *= safeAlpha;
    ctx2.imageSmoothingEnabled = false;

    // 1. Transformación raíz ÚNICA anclada exactamente en los pies (cx, footY)
    const waterFloatBob = (state === 'float') ? Math.round(Math.sin((frame || 0) * 0.08) * 1.4) : 0;
    ctx2.translate(cx, footY + waterFloatBob);
    if (state === 'float') {
      // Ondas pixel-art sutiles de Calma bajo las botas sobre la superficie del agua
      const rShift = Math.floor((frame || 0) * 0.12) % 3;
      ctx2.fillStyle = '#9ee2e8';
      ctx2.fillRect(-10 - rShift, 0, 20 + rShift * 2, 1);
      ctx2.fillStyle = '#5faec2';
      ctx2.fillRect(-6, 2, 12, 1);
    }
    if (fx && (fx.squash || fx.stretch || fx.tilt || fx.bob)) {
      const sq = fx.squash || 0, st = fx.stretch || 0;
      const sx2 = 1 + 0.24 * sq - 0.10 * st;
      const sy2 = 1 - 0.26 * sq + 0.13 * st;
      if (fx.tilt) ctx2.rotate(Math.max(-0.15, Math.min(0.15, fx.tilt)));
      ctx2.scale(sx2, sy2);
      if (fx.bob) ctx2.translate(0, -fx.bob * drawScale);
    }
    if (safeFacing < 0) ctx2.scale(-1, 1);
    ctx2.scale(drawScale, drawScale);
    ctx2.translate(-atlas.root.x, -atlas.root.y);

    // 2. CAPA 0 — Accesorios detrás del cuerpo (mochila de viaje perfil 3/4 con movimiento secundario)
    const backId = (acc && acc.back && acc.back !== 'none') ? acc.back : null;
    const bkSpec = backId ? this.getAccessorySpec(backId, atlas) : null;
    if (backId && bkSpec) {
      const bkImg = NARA_V2_ASSETS.getAcc(backId);
      const bkMotion = (backId === 'backpack') ? this._getBackpackMotion(state, frame) : null;
      this._drawAttachedPiece(ctx2, bkImg, bkSpec, meta.anchors[bkSpec.anchor], frame, backId, bkMotion);
    }

    // 3. CAPA 1 — Cuerpo base, cabello emocional, bufanda y atuendo estructurado
    ctx2.drawImage(styled, 0, 0);

    // 3.5 CAPA 2 — Correa de hombro intercalada sobre el torso/chaqueta (unión física real de la mochila)
    if (backId && bkSpec && bkSpec.hasStrap) {
      this._drawBackpackStrap(ctx2, meta, state);
    }

    // 4. CAPA 3 — Destello nítido de impacto (hitFlash)
    if (fx && fx.hitFlashColor && fx.hitFlashAlpha > 0) {
      const em = this._HAIR_RAMPS[emotion] ? emotion : 'ira';
      const outfitId = (acc && acc.outfit) || 'standard';
      const scarfId = (acc && acc.scarf) || 'default';
      const flashCv = this.getFlashFrame(styled, `${frameName}|${em}|${outfitId}|${scarfId}`, fx.hitFlashColor);
      ctx2.save();
      ctx2.globalAlpha *= Math.min(1, fx.hitFlashAlpha);
      ctx2.drawImage(flashCv, 0, 0);
      ctx2.restore();
    }

    // 5. CAPA 4 — Objeto sostenido en mano delantera (casete, poción, escudo, farol, nota)
    const heldId = this.resolveHeldObject(state, acc, fx);
    const obSpec = heldId ? this.getObjectSpec(heldId, atlas) : null;
    if (heldId && obSpec) {
      const obImg = NARA_V2_ASSETS.getObj(heldId);
      this._drawAttachedPiece(ctx2, obImg, obSpec, meta.anchors[obSpec.anchor], frame, heldId);
    }

    // 6. CAPA 5 — Accesorios de cabeza anclados a la coronilla real del frame
    const hatId = (acc && acc.hat && acc.hat !== 'none') ? acc.hat : null;
    const htSpec = hatId ? this.getAccessorySpec(hatId, atlas) : null;
    if (hatId && htSpec) {
      const htImg = NARA_V2_ASSETS.getAcc(hatId);
      this._drawAttachedPiece(ctx2, htImg, htSpec, meta.anchors[htSpec.anchor], frame, hatId);
    }

    // 7. Depuración técnica opcional de anclajes/hitbox/cajas de accesorios
    if (fx && fx.debugAnchors) {
      this._drawAnchorDebug(ctx2, meta, hitW, hitH, drawScale, atlas, acc);
    }

    ctx2.restore();
    return true;
  },
};

// Iniciar precarga y exponer contrato explícito sin sobrescrituras silenciosas
NARA_V2_ASSETS.preload();
if (typeof NARA_PNG !== 'undefined') {
  if (!NARA_PNG._origTryDraw) {
    NARA_PNG._origTryDraw = NARA_PNG.tryDraw.bind(NARA_PNG);
  }
  NARA_PNG.tryDraw = function(ctx2, x, y, state, frame, emotion, facing, alpha = 1, scale = 1, acc = null, fx = null) {
    return NaraRework.draw(ctx2, x, y, state, frame, emotion, facing, alpha, scale, acc, fx);
  };
}

function getNaraAnimationFrame(state, frameTime) {
  return NaraRework.resolveFrame(state || 'idle', frameTime || 0);
}

function drawNaraGameplay(ctx2, x, y, state, frame, emotion = 'ira', facing = 1, alpha = 1, scale = 1, acc = null, fx = null) {
  const ok = NaraRework.draw(ctx2, x, y, state || 'idle', frame || 0, emotion, facing, alpha, scale, acc, fx);
  if (ok) return true;
  if (typeof drawNaraRLE === 'function') {
    const safeEm = (typeof PALETTES !== 'undefined' && PALETTES[emotion]) ? emotion : 'ira';
    drawNaraRLE(ctx2, x, y, state || 'idle', frame || 0, safeEm, facing, alpha == null ? 1 : alpha, scale == null ? 1 : scale, acc, fx);
    return true;
  }
  return false;
}

function drawNaraCinematic(ctx2, x, y, pose = 'idle', frame = 0, emotion = 'ira', facing = 1, alpha = 1, scale = 1, acc = null, fx = null) {
  if (!ctx2) return false;
  const safeEm = NaraRework._HAIR_RAMPS[emotion] ? emotion : 'ira';
  const safeAlpha = Number.isFinite(alpha) ? Math.max(0, Math.min(1, alpha)) : 1;
  ctx2.save();
  ctx2.globalAlpha = 1;
  ctx2.globalCompositeOperation = 'source-over';
  ctx2.filter = 'none';
  const ok = drawNaraGameplay(ctx2, x, y, pose || 'idle', frame || 0, safeEm, facing, safeAlpha, scale, acc, fx);
  ctx2.restore();
  return ok;
}

window.getNaraAnimationFrame = getNaraAnimationFrame;
window.drawNaraGameplay = drawNaraGameplay;
window.drawNaraCinematic = drawNaraCinematic;
window.drawNara = drawNaraGameplay;
window.NaraRework = NaraRework;
window.NARA_V2_ASSETS = NARA_V2_ASSETS;
window.NARA_ACC_PNG = NARA_ACC_PNG;
