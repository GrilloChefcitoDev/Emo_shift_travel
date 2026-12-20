/* ============================================================
   EMO-SHIFT TRAVEL — MÓDULO 44: SPRITES PNG DE JEFES Y 7 NPCS
   ------------------------------------------------------------
   Unifica TODOS los personajes y bosses con arte pixel-art PNG
   coherente de 16 bits (contornos oscuros, sombreado orgánico):
     • Bosses 1, 2 y 4 (Eco Menor, Guardián, La Voz Original):
       usan sus animaciones PNG reales (assets/bosses/) con idle
       animado real (corrigiendo el antiguo congelamiento).
     • Boss 3 (Espejo Roto):
       usa su nuevo sprite PNG pixel-art dedicado
       (assets/bosses/espejo/espejo_roto.png) con animación suave
       de levitación, inclinación en ataque y destello al impacto.
     • Proyección de Tomás:
       usa los sprites PNG originales 48x48 del hermano
       (assets/char/brother/idle_*.png) con aura cálida de memoria.
     • Don Aurelio, Lira, El Maquinista, Doña Carmen, Mateo y Beto:
       usan sus 6 spritesheets PNG pixel-art 48x48 únicos en
       assets/char/npcs/<id>_{east,west}.png, perfectamente
       proporcionados junto a Nara y Tomás.
   ============================================================ */
"use strict";

const BossRework = {
  _espejoImg: null,
  _espejoCanvasCache: {},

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
// 7 PERSONAJES NPC CON SPRITES PNG PIXEL ART REALES (48x48)
// ============================================================
const NPCRework = {
  _ids: ['relojero', 'lira', 'maquinista', 'carmen', 'mateo', 'beto'],
  _cache: {},
  _loaded: false,

  preload() {
    if (this._loaded) return;
    for (const id of this._ids) {
      for (const dir of ['east', 'west']) {
        const img = new Image();
        this._cache[`${id}|${dir}`] = img;
        img.src = `assets/char/npcs/${id}_${dir}.png`;
      }
    }
    this._loaded = true;
  },

  getNPCImage(id, dir) {
    if (!this._loaded) this.preload();
    const img = this._cache[`${id}|${dir}`];
    if (img && img.complete && img.naturalWidth > 0) return img;
    return null;
  },

  drawNPC(ctx2, id, footCenterX, footY, facing = 1, t = 0, emotion = 'ira', scaleMul = 1) {
    const dir = facing < 0 ? 'west' : 'east';
    const s = Number(scaleMul) || 1;
    const drawW = Math.round(48 * s);
    const drawH = Math.round(48 * s);
    const breathe = Math.sin(t * 0.07) * 0.8 * s;

    ctx2.save();
    ctx2.imageSmoothingEnabled = false;

    if (id === 'tomas') {
      // PROYECCIÓN DE TOMÁS: sprites PNG reales del hermano + brillo cálido de memoria
      const fi = (typeof BROTHER_PNG !== 'undefined') ? (Math.floor(t * BROTHER_PNG.fps) % BROTHER_PNG.frames) : 0;
      const img = (typeof BROTHER_PNG !== 'undefined') ? BROTHER_PNG.getImage(dir, fi) : null;
      const shimmer = 0.88 + Math.sin(t * 0.08) * 0.09;
      ctx2.globalAlpha = shimmer;
      if (img) {
        ctx2.drawImage(img, Math.round(footCenterX - drawW / 2), Math.round(footY - drawH + 2 * s - breathe), drawW, drawH);
      } else if (typeof drawShadowBrother === 'function') {
        drawShadowBrother(ctx2, footCenterX - 9 * s, footY - 30 * s, 'idle', t, facing, shimmer, s, null);
      }
      // Motas tibias de memoria alrededor de la proyección
      ctx2.globalAlpha = 0.65;
      const my = Math.sin(t * 0.09) * 4 * s;
      ctx2.fillStyle = '#f0d79a';
      ctx2.fillRect(Math.round(footCenterX - 15 * s), Math.round(footY - 26 * s + my), Math.max(2, Math.round(2 * s)), Math.max(2, Math.round(2 * s)));
      ctx2.fillStyle = '#7ec4cf';
      ctx2.fillRect(Math.round(footCenterX + 13 * s), Math.round(footY - 20 * s - my), Math.max(2, Math.round(2 * s)), Math.max(2, Math.round(2 * s)));
      ctx2.restore();
      return;
    }

    const img = this.getNPCImage(id, dir);
    if (img) {
      // Resplandor cálido suave en el farol de Lira y la linterna del Maquinista
      if (id === 'lira' || id === 'maquinista') {
        const lx = footCenterX + (facing < 0 ? -9 : 9) * s;
        const ly = footY - 14 * s;
        ctx2.globalAlpha = 0.16 + Math.sin(t * 0.1) * 0.05;
        ctx2.fillStyle = id === 'lira' ? '#f5d47a' : '#e07a5f';
        ctx2.beginPath();
        ctx2.arc(lx, ly, 12 * s, 0, Math.PI * 2);
        ctx2.fill();
        ctx2.globalAlpha = 1;
      }
      ctx2.drawImage(img, Math.round(footCenterX - drawW / 2), Math.round(footY - drawH + 2 * s - breathe), drawW, drawH);
    } else if (typeof BROTHER_PNG !== 'undefined') {
      // Fallback limpio mientras carga la imagen
      const fallback = BROTHER_PNG.getImage(dir, 0);
      if (fallback) ctx2.drawImage(fallback, Math.round(footCenterX - drawW / 2), Math.round(footY - drawH + 2 * s), drawW, drawH);
    }

    ctx2.restore();
  },
};
NPCRework.preload();

window.BossRework = BossRework;
window.NPCRework = NPCRework;
