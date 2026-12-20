/* ============================================================
   EMO-SHIFT TRAVEL — MÓDULO 44: UNIFICACIÓN GLOBAL DE JEFES,
   7 NPCS (64x64 ANIMADOS) Y 19 RETRATOS EXPRESIVOS (96x96)
   ------------------------------------------------------------
   Alinea TODO el reparto al estándar aprobado de Nara v2:
     • 7 NPCs (Proyección de Tomás, Don Aurelio, Lira, Maquinista,
       Doña Carmen, Mateo, Beto) en spritesheets 128x64 (2 frames
       idle 64x64, root=32,58, drawScale=0.85 -> misma densidad de
       píxel exacta que Nara v2, contorno #141824, bisel cálido).
     • 19 retratos pixel-art 96x96 en assets/portraits/ (8
       expresiones de Nara + 7 NPCs + 4 Bosses) con detección
       automática de expresión para diálogos, cinemáticas y Diario.
     • 4 Jefes con animaciones reales y destellos pixel-art nítidos.
   ============================================================ */
"use strict";

const UnifiedPortraits = {
  _NARA_EXPS: ['neutral','alegre','triste','enfadado','asustado','sorprendido','determinado','confundido'],
  _NPCS: ['tomas','relojero','lira','maquinista','carmen','mateo','beto'],
  _BOSSES: ['menor','guardian','espejo','final'],
  cache: {},
  loaded: false,

  preload() {
    if (this.loaded) return;
    const load = (key) => {
      const img = new Image();
      img.src = `assets/portraits/${key}.png`;
      this.cache[key] = img;
    };
    this._NARA_EXPS.forEach(e => load('nara_' + e));
    this._NPCS.forEach(n => load('npc_' + n));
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

  resolveKey(speaker, text = '', explicitExp = null) {
    const sp = String(speaker || '').toUpperCase();
    if (!sp || sp === 'NARRADOR' || sp === 'SISTEMA') return null;
    if (sp.includes('NARA')) return 'nara_' + this.detectNaraExpression(text, explicitExp);
    if (sp.includes('TOMÁS') || sp.includes('TOMAS') || sp.includes('HERMANO')) return 'npc_tomas';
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

const BossRework = {
  _espejoImg: null,

  preload() {
    if (this._espejoImg) return;
    this._espejoImg = new Image();
    this._espejoImg.src = 'assets/bosses/espejo/espejo_roto.png';
  },

  _renderEspejo(dir = 'east', fi = 0, emotion = 'miedo', state = 'idle') {
    this.preload();
    const img = this._espejoImg;
    if (!img || !img.complete || img.naturalWidth === 0) return null;

    const W = 96, H = 96;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const cc = cv.getContext('2d');
    cc.imageSmoothingEnabled = false;

    const t = (typeof Game !== 'undefined' && Game.time) ? Game.time : fi * 12;
    const bob = Math.round(Math.sin(t * 0.08) * 2.5);
    const tilt = (state === 'attack' || state === 'charge') ? (dir === 'west' ? -0.09 : 0.09)
               : (state === 'hurt' ? (Math.sin(t * 0.9) * 0.12) : 0);

    cc.save();
    cc.translate(W / 2, H / 2 + bob);
    if (dir === 'west') cc.scale(-1, 1);
    if (tilt) cc.rotate(tilt);
    cc.drawImage(img, -W / 2, -H / 2, W, H);
    if (state === 'hurt' || state === 'defeat') {
      cc.globalCompositeOperation = 'source-atop';
      cc.fillStyle = state === 'defeat' ? 'rgba(245,232,196,0.55)' : 'rgba(255,245,220,0.45)';
      cc.fillRect(-W / 2, -H / 2, W, H);
    } else if (state === 'prepare' || state === 'recover') {
      cc.globalCompositeOperation = 'source-atop';
      cc.fillStyle = state === 'recover' ? 'rgba(138,212,200,0.28)' : 'rgba(200,186,242,0.25)';
      cc.fillRect(-W / 2, -H / 2, W, H);
    }
    cc.restore();
    return cv;
  },

  render(type, dir = 'east', fi = 0, emotion = 'ira', state = 'idle') {
    if (type === 'espejo') {
      const sp = this._renderEspejo(dir, fi, emotion, state);
      if (sp) return sp;
    }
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
// 7 PERSONAJES NPC UNIFICADOS AL ESTÁNDAR NARA v2 (64x64 · 2 FRAMES)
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
      sh.src = `assets/char/npcs_v2/${id}.png`;
      this._v2Sheets[id] = sh;
      // Compatibilidad con claves legacy de QA (relojero..beto)
      if (id !== 'tomas') {
        this._cache[`${id}|east`] = sh;
        this._cache[`${id}|west`] = sh;
      }
    }
    this._loaded = true;
  },

  getNPCImage(id, dir) {
    if (!this._loaded) this.preload();
    const img = this._v2Sheets[id];
    if (img && img.complete && img.naturalWidth > 0) return img;
    return null;
  },

  drawNPC(ctx2, id, footCenterX, footY, facing = 1, t = 0, emotion = 'ira', scaleMul = 1) {
    if (!this._loaded) this.preload();
    const sheet = this.getNPCImage(id);
    const s = 0.85 * (Number(scaleMul) || 1); // Misma densidad exacta 64x64 @ 0.85x que Nara v2!
    const cell = 64, rootX = 32, rootY = 58;
    const frameIdx = (Math.floor((t || 0) * 0.045) % 2);

    ctx2.save();
    ctx2.imageSmoothingEnabled = false;

    if (id === 'tomas') {
      // Proyección de Tomás: cálida y nítida, con motas pixel-art de memoria (sin halos borrosos)
      ctx2.globalAlpha *= (0.90 + Math.sin(t * 0.07) * 0.06);
    }

    if (sheet) {
      ctx2.translate(Math.round(footCenterX), Math.round(footY));
      if (facing < 0) ctx2.scale(-1, 1);
      ctx2.scale(s, s);
      ctx2.translate(-rootX, -rootY);
      ctx2.drawImage(sheet, frameIdx * cell, 0, cell, cell, 0, 0, cell, cell);

      // Destellos pixel-art nítidos (1-2px) en farol de Lira / linterna del Maquinista / motas de Tomás
      if (id === 'lira' || id === 'maquinista') {
        const blink = Math.floor(t * 0.14) % 2;
        ctx2.fillStyle = id === 'lira' ? '#fff4c4' : '#f4a384';
        ctx2.fillRect(42 + blink, 38, 2, 1);
        ctx2.fillRect(44, 36 - blink, 1, 2);
      } else if (id === 'tomas') {
        const my = Math.round(Math.sin(t * 0.08) * 3);
        ctx2.fillStyle = '#f7e5a8';
        ctx2.fillRect(15, 22 + my, 2, 2);
        ctx2.fillStyle = '#96cfc8';
        ctx2.fillRect(47, 30 - my, 2, 2);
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
