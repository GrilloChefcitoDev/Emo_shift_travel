/* ============================================================
   EMO-SHIFT TRAVEL — MÓDULO 43: NARA PNG + ACCESORIOS PIXEL ART
   ------------------------------------------------------------
   Integra los sprites PNG originales 48x48 de Nara (assets/char/)
   con:
     • Animación idle viva de 4 frames + poses expresivas
       (brake, turn, land, dash, crouch, hurt, recover, talk,
       interact, victory) mediante transformaciones suaves sin
       perder el arte pixel-art real.
     • Recoloración pixel-exacta en caché para 8 atuendos y 7 bufandas.
     • 5 accesorios de cabeza PNG reales (assets/char/accessories/)
       anclados dinámicamente a la coronilla de Nara en cada estado
       y dirección (sin flotar ni tapar el rostro).
   ============================================================ */
"use strict";

const NARA_ACC_PNG = {
  ids: ['cap', 'beanie', 'flower', 'crown', 'halo'],
  cache: {},
  loaded: false,

  preload() {
    if (this.loaded) return;
    for (const id of this.ids) {
      for (const dir of ['east', 'west']) {
        const img = new Image();
        this.cache[`${id}|${dir}`] = img;
        img.src = `assets/char/accessories/${id}_${dir}.png`;
      }
    }
    this.loaded = true;
  },

  get(id, dir) {
    if (!this.loaded) this.preload();
    const img = this.cache[`${id}|${dir}`];
    if (img && img.complete && img.naturalWidth > 0) return img;
    return null;
  },
};
NARA_ACC_PNG.preload();

const NaraRework = {
  // Anclajes exactos por estado relativos a los pies de Nara (escala 1.0 sobre sprite 48x48 a 1.15x)
  _HEAD_ANCHOR: {
    idle:     { dx: 1,  dy: -31 },
    walk:     { dx: 1,  dy: -31 },
    run:      { dx: 3,  dy: -30 },
    brake:    { dx: -1, dy: -30 },
    turn:     { dx: 0,  dy: -30 },
    jump:     { dx: 1,  dy: -33 },
    ascend:   { dx: 1,  dy: -33 },
    djump:    { dx: 1,  dy: -34 },
    fall:     { dx: 1,  dy: -32 },
    land:     { dx: 1,  dy: -28 },
    dash:     { dx: 5,  dy: -27 },
    crouch:   { dx: 2,  dy: -23 },
    hurt:     { dx: -2, dy: -30 },
    recover:  { dx: 0,  dy: -30 },
    interact: { dx: 2,  dy: -31 },
    talk:     { dx: 1,  dy: -31 },
    victory:  { dx: 1,  dy: -33 },
    wall:     { dx: 0,  dy: -31 },
    lookup:   { dx: 1,  dy: -32 },
  },

  // Ajuste fino por tipo de accesorio PNG (offset extra sobre la coronilla + ancho visual)
  _ACC_FIT: {
    cap:    { w: 19, h: 15, ox: 2,  oy: -6 },
    beanie: { w: 18, h: 15, ox: 0,  oy: -7 },
    flower: { w: 13, h: 13, ox: 5,  oy: -5 },
    crown:  { w: 16, h: 13, ox: 0,  oy: -8 },
    halo:   { w: 22, h: 12, ox: 0,  oy: -12 },
  },

  drawAccessoryPNG(ctx2, cx, footY, hatId, facing, scale, state, frame) {
    if (!hatId || hatId === 'none') return;
    const dir = facing < 0 ? 'west' : 'east';
    const img = NARA_ACC_PNG.get(hatId, dir);
    const anchor = this._HEAD_ANCHOR[state] || this._HEAD_ANCHOR.idle;
    const fit = this._ACC_FIT[hatId];
    if (!img || !fit) return;

    const bob = (hatId === 'halo') ? Math.sin((frame || 0) * 0.1) * 1.6 * scale
              : (state === 'idle' ? Math.sin((frame || 0) * 0.08) * 0.6 * scale : 0);
    const dirSign = facing < 0 ? -1 : 1;
    const drawW = fit.w * scale;
    const drawH = fit.h * scale;
    const ax = cx + (anchor.dx + fit.ox) * dirSign * scale;
    const ay = footY + (anchor.dy + fit.oy) * scale + bob;

    ctx2.save();
    ctx2.imageSmoothingEnabled = false;
    ctx2.drawImage(img, Math.round(ax - drawW / 2), Math.round(ay - drawH / 2), Math.round(drawW), Math.round(drawH));
    ctx2.restore();
  },

  draw(ctx2, x, y, state, frame, emotion = 'ira', facing = 1, alpha = 1, scale = 1, acc = null, fx = null) {
    // Usar el motor PNG real de Nara (assets/char/*.png) con animaciones vivas y accesorios PNG
    if (typeof NARA_PNG !== 'undefined' && typeof NARA_PNG._origTryDraw === 'function') {
      // Mapear nuevos estados expresivos a animaciones base + deformación elástica sutil
      let mappedState = state;
      let extraFx = fx ? { ...fx } : {};
      if (state === 'brake' || state === 'turn') {
        mappedState = 'idle';
        extraFx.scaleX = (extraFx.scaleX || 1) * 0.94;
        extraFx.scaleY = (extraFx.scaleY || 1) * 1.04;
      } else if (state === 'land') {
        mappedState = 'crouch';
        extraFx.scaleX = (extraFx.scaleX || 1) * 1.12;
        extraFx.scaleY = (extraFx.scaleY || 1) * 0.88;
      } else if (state === 'ascend') {
        mappedState = 'jump';
      } else if (state === 'recover') {
        mappedState = 'idle';
      } else if (state === 'talk') {
        mappedState = 'interact';
      } else if (state === 'emote') {
        mappedState = 'victory';
      }

      // Dibujar PNG real de Nara SIN el gorro procedural antiguo (lo dibujamos con PNG real abajo)
      const accWithoutLegacyHat = acc ? { ...acc, hat: 'none' } : null;
      const drawn = NARA_PNG._origTryDraw(ctx2, x, y, mappedState, frame, emotion, facing, alpha, scale, accWithoutLegacyHat, extraFx);
      if (drawn && acc && acc.hat && acc.hat !== 'none') {
        const cx = x + (18 * scale) / 2;
        const footY = y + 26 * scale;
        ctx2.save();
        ctx2.globalAlpha = alpha;
        this.drawAccessoryPNG(ctx2, cx, footY, acc.hat, facing, scale, state, frame);
        ctx2.restore();
      }
      return drawn;
    }
    return false;
  },
};

// Activar respiración viva en los 4 PNG reales de idle + conectar accesorios PNG
if (typeof NARA_PNG !== 'undefined') {
  if (NARA_PNG.anims && NARA_PNG.anims.idle) {
    NARA_PNG.anims.idle = { src: 'idle', fps: 4.5, loop: true, n: 4 };
  }
  if (!NARA_PNG._origTryDraw) {
    NARA_PNG._origTryDraw = NARA_PNG.tryDraw.bind(NARA_PNG);
  }
  NARA_PNG.tryDraw = function(ctx2, x, y, state, frame, emotion, facing, alpha = 1, scale = 1, acc = null, fx = null) {
    return NaraRework.draw(ctx2, x, y, state, frame, emotion, facing, alpha, scale, acc, fx);
  };
}
window.NaraRework = NaraRework;
window.NARA_ACC_PNG = NARA_ACC_PNG;
