/* ============================================================
   EMO-SHIFT TRAVEL — MÓDULO 44: UNIFICACIÓN GLOBAL DE JEFES,
   7 NPCS (64x64 ANIMADOS) Y 22 RETRATOS EXPRESIVOS (96x96)
   ------------------------------------------------------------
   Alinea TODO el reparto al estándar aprobado de Nara v2:
     • Recuerdo de Tomás: spritesheet 512x64 (8 poses 64x64:
       idle0/1, talk, listen, walk0/1, point, worry; root=32,58,
       drawScale=0.85) + 4 retratos expresivos 96x96 (neutral,
       alegre, preocupado, nostálgico).
     • Otros 6 NPCs (Don Aurelio, Lira, Maquinista, Doña Carmen,
       Mateo, Beto): 128x64 (2 frames idle 64x64).
     • 4 Jefes Principales (Eco Menor, Guardián del Silencio,
       Espejo Roto, La Voz Original): spritesheets v2 768x128
       (6 estados 128x128: idle, prepare, attack, hurt, recover,
       defeat) con caché por dirección y 4 retratos 96x96.
   ============================================================ */
"use strict";

const UnifiedPortraits = {
  _NARA_EXPS: ['neutral','alegre','triste','enfadado','asustado','sorprendido','determinado','confundido'],
  _TOMAS_EXPS: ['neutral','alegre','preocupado','nostalgico'],
  _NPCS: ['tomas','relojero','lira','maquinista','carmen','mateo','beto'],
  _BOSSES: ['menor','guardian','espejo','final'],
  cache: {},
  loaded: false,

  preload() {
    if (this.loaded) return;
    const load = (key) => {
      const img = new Image();
      const v = key.startsWith('npc_tomas') ? '?v=3.1' : '';
      img.src = `assets/portraits/${key}.png${v}`;
      this.cache[key] = img;
    };
    this._NARA_EXPS.forEach(e => load('nara_' + e));
    this._NPCS.forEach(n => load('npc_' + n));
    load('npc_tomas_alegre');
    load('npc_tomas_preocupado');
    load('npc_tomas_nostalgico');
    this._BOSSES.forEach(b => load('boss_' + b));
    this.loaded = true;
  },

  detectNaraExpression(text, explicitExp) {
    if (explicitExp && this._NARA_EXPS.includes(explicitExp)) return explicitExp;
    const t = String(text || '').toLowerCase();
    if (/¡|wow|qué\?!|no puede ser|espera!/.test(t)) return 'sorprendido';
    if (/rabia|basta|no te dejaré|enfad|furio|romp/.test(t)) return 'enfadado';
    if (/miedo|asusta|tiembl|oscur|sombra|escond/.test(t)) return 'asustado';
    if (/trist|llor|extrañ|dolor|perd|solo|sola|herid/.test(t)) return 'triste';
    if (/gracias|feliz|aleg|sonr|qué bien|juntos|bonito|recuerdo/.test(t)) return 'alegre';
    if (/\?/.test(t)) return 'confundido';
    if (/seguir|adelante|puedo|decid|eleg|voy a|cinta/.test(t)) return 'determinado';
    return 'neutral';
  },

  detectTomasExpression(text, explicitExp) {
    if (explicitExp && this._TOMAS_EXPS.includes(explicitExp)) {
      return explicitExp === 'neutral' ? 'npc_tomas' : 'npc_tomas_' + explicitExp;
    }
    const t = String(text || '').toLowerCase();
    if (/cuidado|culpa|miedo|duele|duelen|herid|llor|no fue tu culpa|escúchame|difícil|pesa|atrapad/.test(t)) {
      return 'npc_tomas_preocupado';
    }
    if (/reímos|barcos|cometas|orgulloso|sonr|feliz|aleg|gracias|brillar|lo hiciste|bonito|qué bien/.test(t)) {
      return 'npc_tomas_alegre';
    }
    if (/recuerd|cinta|zumbido|memoria|sábado|tarde|tiempo|antes|infancia|extrañ|soñ|música|azotea/.test(t)) {
      return 'npc_tomas_nostalgico';
    }
    return 'npc_tomas';
  },

  resolveKey(speaker, text = '', explicitExp = null) {
    const sp = String(speaker || '').toUpperCase();
    if (!sp || sp === 'NARRADOR' || sp === 'SISTEMA') return null;
    if (sp.includes('NARA')) return 'nara_' + this.detectNaraExpression(text, explicitExp);
    if (sp.includes('TOMÁS') || sp.includes('TOMAS') || sp.includes('HERMANO')) {
      return this.detectTomasExpression(text, explicitExp);
    }
    if (sp.includes('AURELIO') || sp.includes('RELOJERO')) return 'npc_relojero';
    if (sp.includes('LIRA')) return 'npc_lira';
    if (sp.includes('MAQUINISTA')) return 'npc_maquinista';
    if (sp.includes('CARMEN')) return 'npc_carmen';
    if (sp.includes('MATEO')) return 'npc_mateo';
    if (sp.includes('BETO')) return 'npc_beto';
    if (sp.includes('ECO MENOR')) return 'boss_menor';
    if (sp.includes('GUARDIÁN') || sp.includes('GUARDIAN')) return 'boss_guardian';
    if (sp.includes('ESPEJO')) return 'boss_espejo';
    if (sp.includes('VOZ')) return 'boss_final';
    return null;
  },

  getURL(speaker, text = '', explicitExp = null) {
    if (!this.loaded) this.preload();
    const key = this.resolveKey(speaker, text, explicitExp);
    return key ? `assets/portraits/${key}.png` : null;
  },

  getImage(key) {
    if (!this.loaded) this.preload();
    const img = this.cache[key];
    return (img && img.complete && img.naturalWidth > 0) ? img : null;
  },
};
UnifiedPortraits.preload();

// ============================================================
// 4 BOSSES PRINCIPALES v2 — SPRITESHEETS 768x128 (6 ESTADOS)
// Frames: 0=idle, 1=prepare, 2=attack, 3=hurt, 4=recover, 5=defeat
// Orientación nativa de los sheets: mirando a la IZQUIERDA ('west').
// ============================================================
const BossRework = {
  _types: ['menor', 'guardian', 'espejo', 'final'],
  _sheets: {},
  _frameCache: {},
  _loaded: false,

  preload() {
    if (this._loaded) return;
    for (const type of this._types) {
      const img = new Image();
      img.src = `assets/bosses_v2/${type}_sheet.png`;
      this._sheets[type] = img;
    }
    this._loaded = true;
  },

  _mapStateToFrame(state, fi = 0) {
    switch (state) {
      case 'prepare':
      case 'shot_tell':
      case 'slam_tell':
      case 'charge_tell':
      case 'resonance_tell':
      case 'tp':
        return 1;
      case 'attack':
      case 'charge':
      case 'slam':
        return 2;
      case 'hurt':
        return 3;
      case 'recover':
        return 4;
      case 'defeat':
        return 5;
      case 'intro':
        return (fi % 4 === 2) ? 1 : 0;
      default:
        return 0;
    }
  },

  _getFrameCanvas(type, frameIdx, dir) {
    if (!this._loaded) this.preload();
    const sheet = this._sheets[type];
    if (!sheet || !sheet.complete || sheet.naturalWidth === 0) return null;

    const flip = (dir === 'east') ? 1 : 0; // sheets face LEFT ('west') natively
    const key = `${type}|${frameIdx}|${flip}`;
    if (this._frameCache[key]) return this._frameCache[key];

    const cell = 128;
    const cv = document.createElement('canvas');
    cv.width = cell;
    cv.height = cell;
    const cc = cv.getContext('2d');
    cc.imageSmoothingEnabled = false;
    if (flip) {
      cc.translate(cell, 0);
      cc.scale(-1, 1);
    }
    cc.drawImage(sheet, frameIdx * cell, 0, cell, cell, 0, 0, cell, cell);
    this._frameCache[key] = cv;
    return cv;
  },

  isV2Ready(type) {
    if (!this._loaded) this.preload();
    const s = this._sheets[type];
    return !!(s && s.complete && s.naturalWidth >= 768);
  },

  render(type, dir = 'west', fi = 0, emotion = 'ira', state = 'idle') {
    const fIdx = this._mapStateToFrame(state, fi);
    const v2 = this._getFrameCanvas(type, fIdx, dir);
    if (v2) return v2;

    if (typeof BOSS_ANIMATIONS !== 'undefined' && typeof BOSS_ANIMATIONS.frame === 'function') {
      const animFrame = BOSS_ANIMATIONS.frame(type, state, dir);
      if (animFrame) return animFrame;
    }
    if (typeof BOSS_PX_SPRITES !== 'undefined' && typeof BOSS_PX_SPRITES._legacyGet === 'function') {
      return BOSS_PX_SPRITES._legacyGet(type, dir, fi, emotion, state);
    }
    return null;
  },
};
BossRework.preload();

if (typeof BOSS_PX_SPRITES !== 'undefined') {
  if (!BOSS_PX_SPRITES._legacyGet) {
    BOSS_PX_SPRITES._legacyGet = BOSS_PX_SPRITES.get.bind(BOSS_PX_SPRITES);
  }
  BOSS_PX_SPRITES.get = function(type, dir, fi, emotion, state = 'idle') {
    return BossRework.render(type, dir, fi, emotion, state);
  };
}

// ============================================================
// 7 PERSONAJES NPC UNIFICADOS AL ESTÁNDAR NARA v2 (64x64)
// Tomás: 8 poses (512x64) · Resto de NPCs: 2 poses (128x64)
// ============================================================
const NPCRework = {
  _ids: ['tomas', 'relojero', 'lira', 'maquinista', 'carmen', 'mateo', 'beto'],
  _v2Sheets: {},
  _cache: {},
  _loaded: false,

  preload() {
    if (this._loaded) return;
    for (const id of this._ids) {
      const sh = new Image();
      sh.src = `assets/char/npcs_v2/${id}.png${id === 'tomas' ? '?v=3.1' : ''}`;
      this._v2Sheets[id] = sh;
      if (id !== 'tomas') {
        this._cache[`${id}|east`] = sh;
        this._cache[`${id}|west`] = sh;
      }
    }
    this._loaded = true;
  },

  getNPCImage(id) {
    if (!this._loaded) this.preload();
    const img = this._v2Sheets[id];
    if (img && img.complete && img.naturalWidth > 0) return img;
    return null;
  },

  _resolveTomasFrame(pose, t) {
    const tick = t || 0;
    switch (pose) {
      case 'talk':   return (Math.floor(tick * 0.14) % 2 === 0) ? 2 : 0;
      case 'listen': return 3;
      case 'walk':   return (Math.floor(tick * 0.16) % 2 === 0) ? 4 : 5;
      case 'point':  return 6;
      case 'worry':  return 7;
      default:       return (Math.floor(tick * 0.04) % 2); // idle0 / idle1
    }
  },

  drawNPC(ctx2, id, footCenterX, footY, facing = 1, t = 0, emotion = 'ira', scaleMul = 1, pose = 'idle') {
    if (!this._loaded) this.preload();
    const sheet = this.getNPCImage(id);
    const s = 0.85 * (Number(scaleMul) || 1); // Misma densidad exacta 64x64 @ 0.85x que Nara v2
    const cell = 64, rootX = 32, rootY = 58;
    const maxFrames = sheet ? Math.max(1, Math.floor(sheet.naturalWidth / cell)) : 2;
    const frameIdx = (id === 'tomas' && maxFrames >= 8)
      ? this._resolveTomasFrame(pose, t)
      : (Math.floor((t || 0) * 0.045) % maxFrames);

    ctx2.save();
    ctx2.imageSmoothingEnabled = false;

    if (id === 'tomas') {
      // Recuerdo de Tomás: presencia cálida y nítida con sutil respiración de memoria
      ctx2.globalAlpha *= (0.93 + Math.sin((t || 0) * 0.065) * 0.05);
    }

    if (sheet) {
      ctx2.translate(Math.round(footCenterX), Math.round(footY));
      if (facing < 0) ctx2.scale(-1, 1);
      ctx2.scale(s, s);
      ctx2.translate(-rootX, -rootY);
      ctx2.drawImage(sheet, frameIdx * cell, 0, cell, cell, 0, 0, cell, cell);

      // Destellos pixel-art nítidos (1-2px) en farol / linterna / motas cálidas de recuerdo
      if (id === 'lira' || id === 'maquinista') {
        const blink = Math.floor((t || 0) * 0.14) % 2;
        ctx2.fillStyle = id === 'lira' ? '#fff4c4' : '#f4a384';
        ctx2.fillRect(42 + blink, 38, 2, 1);
        ctx2.fillRect(44, 36 - blink, 1, 2);
      } else if (id === 'tomas') {
        const my = Math.round(Math.sin((t || 0) * 0.075) * 3);
        ctx2.fillStyle = '#f7e5a8';
        ctx2.fillRect(13, 18 + my, 2, 2);
        ctx2.fillStyle = '#96cfc8';
        ctx2.fillRect(49, 28 - my, 2, 2);
      }
    } else if (typeof BROTHER_PNG !== 'undefined') {
      const dir = facing < 0 ? 'west' : 'east';
      const fallback = BROTHER_PNG.getImage(dir, 0);
      const dw = Math.round(48 * (Number(scaleMul) || 1));
      if (fallback) ctx2.drawImage(fallback, Math.round(footCenterX - dw / 2), Math.round(footY - dw + 2), dw, dw);
    }

    ctx2.restore();
  },
};
NPCRework.preload();

window.UnifiedPortraits = UnifiedPortraits;
window.BossRework = BossRework;
window.NPCRework = NPCRework;
