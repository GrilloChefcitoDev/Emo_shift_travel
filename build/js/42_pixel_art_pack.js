/* ============================================================
   EMO-SHIFT TRAVEL — MÓDULO 42: PIXEL ART PACK UNIFICADO
   ------------------------------------------------------------
   Biblioteca compartida de sprites pixel-art retrofuturistas /
   analógico-liminales (16x16 / 20x20, contorno #141824):
     1. Familia de NOTAS / PAPELES (reemplaza triángulos y diamantes):
        - 'common' : Nota escrita con líneas y esquina doblada
        - 'folded' : Hoja doblada con pliegue diagonal y chinche de latón
        - 'torn'   : Fragmento rasgado de página o diario
        - 'sealed' : Carta / sobre sellado con lacre o cinta especial
     2. Iconos unificados de TIENDA, INVENTARIO y COSMÉTICOS
     3. Utilería de refugio (bancas, tablones analógicos)
   ============================================================ */
"use strict";

const PixelArtPack = {
  _cache: {},
  _dataUrlCache: {},

  _makeCanvas(w, h) {
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    return cv;
  },

  _blit(cc, rows, pal, ox = 0, oy = 0, s = 1) {
    for (let y = 0; y < rows.length; y++) {
      const row = rows[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '.' || ch === ' ') continue;
        const col = pal[ch];
        if (!col) continue;
        cc.fillStyle = col;
        cc.fillRect(ox + x * s, oy + y * s, s, s);
      }
    }
  },

  // ---- 1. FAMILIA DE NOTAS / PAPELES PIXEL ART (16x16) ----
  // Reemplaza los antiguos triángulos y diamantes geométricos del mapa y mundo.
  _NOTE_MAPS: {
    // Nota común: hoja crema con líneas de tinta, esquina superior doblada y alfiler de latón
    common: [
      '......KKKK......',
      '.....KGGGGK.....',
      '..KKKKKKKKKK....',
      '..KPPPPPPPFKK...',
      '..KPIIIIPPFFK...',
      '..KPPPPPPPFKK...',
      '..KPIIIIIKPPK...',
      '..KPPPPPPPPPK...',
      '..KPIIIIIPPPK...',
      '..KPPPPPPPPPK...',
      '..KPIIIPPPPPK...',
      '..KPPPPPPPPPK...',
      '..KSSPPPPSSPK...',
      '..KKKKKKKKKKK...',
      '................',
      '................',
    ],
    // Papel doblado: nota plegada en dos con pliegue sombreado y sello lateral
    folded: [
      '................',
      '....KKKKKKKK....',
      '...KPPPPPPPPK...',
      '..KPPIIIPPPSSK..',
      '..KPPPPPPPPSSK..',
      '..KPPIIIIPKSK...',
      '..KPPPPPPKSSPK..',
      '..KSSSSSKPPPPK..',
      '..KPPPPPIIIPPK..',
      '..KPPPPPPPPPPK..',
      '..KPPIIIIPPPPK..',
      '..KPPPPPPPAAPK..',
      '..KSSSSSSPAAKK..',
      '...KKKKKKKKKK...',
      '................',
      '................',
    ],
    // Fragmento rasgado: borde inferior irregular con tinta destacada
    torn: [
      '................',
      '..KKKKKKKKKKK...',
      '..KPPPPPPPPPK...',
      '..KPAAAPPPPPK...',
      '..KPPPPPPPPPK...',
      '..KPIIIIIIPPK...',
      '..KPPPPPPPPPK...',
      '..KPIIIIPPPPK...',
      '..KPPPPPPPPPK...',
      '..KPPIIIPPPPK...',
      '..KPPSSKPPSSK...',
      '..KPPK.KPK.KK...',
      '..KKK...K.......',
      '................',
      '................',
      '................',
    ],
    // Documento / carta especial: sobre de archivo sellado con lacre/emblema de emoción
    sealed: [
      '................',
      '................',
      '.KKKKKKKKKKKKKK.',
      '.KPPPPPPPPPPPPK.',
      '.KPKPPPPPPPPKPK.',
      '.KPPKPPPPPPKPPK.',
      '.KPPPKKAAKKPPPK.',
      '.KPPPPKAAKPPPPK.',
      '.KPPPKKAAKKPPPK.',
      '.KPPKSSPPSSKPPK.',
      '.KPKSSPPPPSSKPK.',
      '.KSSPPPPPPPPSSK.',
      '.KKKKKKKKKKKKKK.',
      '................',
      '................',
      '................',
    ],
  },

  getNoteSprite(variant = 'common', accent = '#d9a45c', active = false) {
    const v = this._NOTE_MAPS[variant] ? variant : 'common';
    const key = `note|${v}|${accent}|${active ? 1 : 0}`;
    if (this._cache[key]) return this._cache[key];
    const cv = this._makeCanvas(16, 16);
    const cc = cv.getContext('2d');
    cc.imageSmoothingEnabled = false;
    const pal = {
      K: active ? '#0b0f17' : '#141824',
      P: active ? '#fff8e8' : '#efe2c6',
      S: active ? '#e2cfa8' : '#cbb996',
      F: active ? '#f4e3be' : '#d6c4a0',
      I: '#4e5b6e',
      G: active ? '#f8dc8c' : '#c9a45c',
      A: accent || '#d9644a',
    };
    this._blit(cc, this._NOTE_MAPS[v], pal, 0, 0, 1);
    this._cache[key] = cv;
    return cv;
  },

  drawNote(ctx2, cx, cy, variant = 'common', accent = '#d9a45c', scale = 1.5, active = false) {
    const spr = this.getNoteSprite(variant, accent, active);
    const w = Math.round(16 * scale);
    const h = Math.round(16 * scale);
    ctx2.save();
    ctx2.imageSmoothingEnabled = false;
    ctx2.drawImage(spr, Math.round(cx - w / 2), Math.round(cy - h / 2), w, h);
    ctx2.restore();
  },

  noteDataURL(variant = 'common', accent = '#d9a45c', active = false) {
    const key = `noteUrl|${variant}|${accent}|${active ? 1 : 0}`;
    if (this._dataUrlCache[key]) return this._dataUrlCache[key];
    const spr = this.getNoteSprite(variant, accent, active);
    const cv = this._makeCanvas(32, 32);
    const cc = cv.getContext('2d');
    cc.imageSmoothingEnabled = false;
    cc.drawImage(spr, 0, 0, 32, 32);
    const url = cv.toDataURL('image/png');
    this._dataUrlCache[key] = url;
    return url;
  },

  // Mapea una categoría de lore a su variante de papel coherente
  noteVariantForLoreCategory(cat) {
    const c = String(cat || '').toLowerCase();
    if (c === 'secret' || c === 'audio' || c === 'photo' || c === 'water') return 'sealed';
    if (c === 'diary' || c === 'log' || c === 'ticket') return 'folded';
    if (c === 'graffiti' || c === 'mirror' || c === 'nature' || c === 'mechanism' || c === 'object') return 'torn';
    return 'common';
  },

  // ---- 2. ICONOS UNIFICADOS 16x16 -> 32x32 (TIENDA, INVENTARIO, MEJORAS, COSMÉTICOS) ----
  _ITEM_MAPS: {
    potion: [
      '......KKKK......',
      '.....KGGGGK.....',
      '......KCCK......',
      '......KCCK......',
      '.....KCCCCK.....',
      '....KCCLLCCK....',
      '...KCCLLLLCCK...',
      '...KCCLLLLCCK...',
      '...KCCLLLLCCK...',
      '...KCCLLLLCCK...',
      '...KCCLLLLCCK...',
      '....KCCLLCCK....',
      '.....KKKKKK.....',
      '................',
      '................',
      '................',
    ],
    shield: [
      '................',
      '....KKKKKKKK....',
      '...KGGGGGGGGK...',
      '..KGPPPPPPPPGK..',
      '..KGPPBBBBPPGK..',
      '..KGPPBBBBPPGK..',
      '..KGPBBBBBBPGK..',
      '..KGPPBBBBPPGK..',
      '...KGPPBBPPGK...',
      '...KGGPPPPGGK...',
      '....KGGPPGGK....',
      '.....KGGGGK.....',
      '......KKKK......',
      '................',
      '................',
      '................',
    ],
    extra_life: [
      '................',
      '................',
      '...KKKK..KKKK...',
      '..KRRRRKKRRRRK..',
      '.KRRHHHRRrrrrRK.',
      '.KRRHHRRRrrrrRK.',
      '.KRRRRRRRRrrrRK.',
      '..KRRRRRRRrrRK..',
      '...KRRRRRRrRK...',
      '....KRRRRRRK....',
      '.....KRRRRK.....',
      '......KRRK......',
      '.......KK.......',
      '................',
      '................',
      '................',
    ],
    cassette: [
      '................',
      '................',
      '.KKKKKKKKKKKKKK.',
      '.KDDDDDDDDDDDDK.',
      '.KDGGGGGGGGGGDK.',
      '.KDGPPPPPPPPGDK.',
      '.KDGPWWPPWWPGDK.',
      '.KDGPWKPPKWPGDK.',
      '.KDGPWWPPWWPGDK.',
      '.KDDPPPPPPPPDDK.',
      '.KDDDKKKKKKDDDK.',
      '.KDDKGGGGGGKDDK.',
      '.KKKKKKKKKKKKKK.',
      '................',
      '................',
      '................',
    ],
    cosmetic_coat: [
      '................',
      '....KK....KK....',
      '...KAAKKKKAAK...',
      '..KAAAGGGGAAAK..',
      '..KAAKAAAAKAAK..',
      '..KAAKAGGAKAAK..',
      '..KAAKAAAAKAAK..',
      '..KK.KAGGAK.KK..',
      '.....KAAAAK.....',
      '....KAAKKAAK....',
      '....KAAKKAAK....',
      '....KSSKKSSK....',
      '....KKKKKKKK....',
      '................',
      '................',
      '................',
    ],
    cosmetic_scarf: [
      '................',
      '................',
      '....KKKKKKKK....',
      '...KAAAAAAAAK...',
      '..KAAHHHHHHAAK..',
      '..KAAAAAAAAAAK..',
      '...KKAAAAAAKK...',
      '.....KAAAAK.....',
      '.....KAAKKAK....',
      '.....KAAKKAK....',
      '.....KSSKKSK....',
      '.....KGGK.KK....',
      '.....KKK........',
      '................',
      '................',
      '................',
    ],
    cosmetic_hat: [
      '................',
      '................',
      '......KKKK......',
      '.....KGGGGK.....',
      '....KAAAAAAK....',
      '...KAAHHHHAAK...',
      '..KAAAAAAAAAAK..',
      '..KGGGGGGGGGGK..',
      '.KKKKKKKKKKKKKK.',
      '.KSSSSSSSSSSSSK.',
      '..KKKKKKKKKKKK..',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    relic: [
      '................',
      '......KKKK......',
      '.....KGGGGK.....',
      '....KGGPPGGK....',
      '...KGPAAAAPGK...',
      '..KGPAHHHHAPGK..',
      '..KGPAHHHHAPGK..',
      '...KGPAAAAPGK...',
      '....KGGPPGGK....',
      '.....KGGGGK.....',
      '......KGGK......',
      '.....KGGGGK.....',
      '......KKKK......',
      '................',
      '................',
      '................',
    ],
  },

  getItemIconCanvas(kind, accent = '#c9a45c') {
    const key = `icon|${kind}|${accent}`;
    if (this._cache[key]) return this._cache[key];
    const map = this._ITEM_MAPS[kind] || this._ITEM_MAPS.cassette;
    const cv = this._makeCanvas(32, 32);
    const cc = cv.getContext('2d');
    cc.imageSmoothingEnabled = false;
    const pal = {
      K: '#121722',
      G: '#d8b468',
      C: '#a7d6d0',
      L: '#5fa89f',
      P: '#efe2c6',
      B: '#8f7ec4',
      R: '#d9644a',
      r: '#a44332',
      H: '#fbf2df',
      D: '#243140',
      W: '#e8dac0',
      A: accent || '#5fa89f',
      S: '#2b3949',
    };
    this._blit(cc, map, pal, 0, 0, 2);
    this._cache[key] = cv;
    return cv;
  },

  drawItemIcon(targetCanvas, kind, accent) {
    if (!targetCanvas) return;
    const src = this.getItemIconCanvas(kind, accent);
    const cc = targetCanvas.getContext('2d');
    cc.imageSmoothingEnabled = false;
    cc.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
    cc.drawImage(src, 0, 0, targetCanvas.width, targetCanvas.height);
  },

  iconDataURL(kind, accent = '#c9a45c') {
    const key = `iconUrl|${kind}|${accent}`;
    if (this._dataUrlCache[key]) return this._dataUrlCache[key];
    const url = this.getItemIconCanvas(kind, accent).toDataURL('image/png');
    this._dataUrlCache[key] = url;
    return url;
  },
};

window.PixelArtPack = PixelArtPack;
