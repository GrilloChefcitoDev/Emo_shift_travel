/* ============================================================
   EMO-SHIFT TRAVEL — MÓDULO 43: NARA PIXEL ART MULTICAPA
   ------------------------------------------------------------
   Rediseño integral de Nara (32x36 lógico, contorno #141824):
   • 16 estados animados propios (idle respirando + parpadeo,
     walk, run, brake, turn, jump/ascend, djump, fall, land,
     dash, crouch, hurt, recover, interact, talk, victory/emote).
   • Arquitectura modular de 6 capas reales con anclajes por frame
     (headAnchor, neckAnchor, torsoAnchor, tailAnchor):
       0. Melena trasera + cola flotante de bufanda
       1. Cuerpo base (piernas, botas, torso, brazos, rostro vivo)
       2. Atuendo modular (8 siluetas reales distintas, no solo tinte)
       3. Cabello frontal teñido por emoción
       4. Bufanda frontal (7 diseños)
       5. Accesorio de cabeza (6 piezas ancladas exactamente a headAnchor)
   • Conserva intacto el hitbox físico (18x26) y las partidas guardadas.
   ============================================================ */
"use strict";

const NaraRework = {
  _OUTFIT_STYLES: {
    standard:    { main:'#2f4359', light:'#455f7a', dark:'#1d2a3a', trim:'#c9a45c', kind:'jacket' },
    longcoat:    { main:'#37455e', light:'#4d5f80', dark:'#212b3d', trim:'#dfbf7b', kind:'trench' },
    shortjacket: { main:'#8b4b3d', light:'#b56654', dark:'#592d25', trim:'#e5c68a', kind:'bomber' },
    vest:        { main:'#4e634c', light:'#6c8769', dark:'#314030', trim:'#efe2c6', kind:'vest' },
    hoodie:      { main:'#425c73', light:'#5f809c', dark:'#27394a', trim:'#a7d6d0', kind:'hoodie' },
    berry:       { main:'#7d384f', light:'#a6506c', dark:'#4f2030', trim:'#f0c9c0', kind:'dress' },
    station:     { main:'#2e4c54', light:'#466f7a', dark:'#1b2f36', trim:'#d9b263', kind:'uniform' },
    starnight:   { main:'#2c2952', light:'#46427d', dark:'#181633', trim:'#f4d786', kind:'starcoat' },
  },

  _SCARF_STYLES: {
    default: null, // sigue la emoción activa
    red:    { main:'#cf5345', light:'#ed7b6d', dark:'#872e26' },
    blue:   { main:'#4e95ba', light:'#7dc0e3', dark:'#2c5d78' },
    green:  { main:'#599c6d', light:'#84c496', dark:'#346342' },
    gold:   { main:'#d4aa54', light:'#f2d488', dark:'#8c6a2a' },
    purple: { main:'#8f72bd', light:'#baa0e6', dark:'#554078' },
    winter: { main:'#d9e2ea', light:'#f7fbff', dark:'#94a6b8' },
  },

  _EMOTION_HAIR: {
    ira:     { main:'#c95842', light:'#eb846c', dark:'#7a2e22', eye:'#ffd1a6', scarf:'#d9644a' },
    calma:   { main:'#539990', light:'#87cfc6', dark:'#2b5c57', eye:'#c4f5ee', scarf:'#5fa89f' },
    miedo:   { main:'#8270b5', light:'#b3a3e3', dark:'#483b6e', eye:'#dcd2ff', scarf:'#8f7ec4' },
    alegria: { main:'#c9ac53', light:'#f0d984', dark:'#7d6528', eye:'#fff3ba', scarf:'#ccb664' },
    neutral: { main:'#8a5848', light:'#b37b68', dark:'#543228', eye:'#e8dac0', scarf:'#c97b59' },
  },

  // Calcula la geometría de pose y anclajes exactos por frame para cada uno de los 16 estados
  _pose(state, frame, facing) {
    const f = Math.max(0, Number(frame) || 0);
    const p = {
      bodyBob: 0,
      headX: 16, headY: 9,
      torsoX: 16, torsoY: 18,
      leanX: 0,
      crouch: 0,
      leftLegX: 14, leftLegY: 28,
      rightLegX: 18, rightLegY: 28,
      armFrontX: 19, armFrontY: 20,
      armBackX: 12, armBackY: 20,
      tailLift: 0, tailWave: 0,
      blink: false,
      mouth: 'none',
      eyes: 'normal',
      reach: false,
      dashTrail: false,
      tiltDeg: 0,
    };

    if (state === 'idle' || state === 'lookup') {
      const cyc = Math.floor(f * 0.08) % 4;
      p.bodyBob = (cyc === 1 || cyc === 2) ? 1 : 0;
      p.headY = 9 + p.bodyBob;
      p.torsoY = 18 + p.bodyBob;
      p.tailWave = Math.sin(f * 0.09) * 1.6;
      p.blink = (Math.floor(f) % 150) > 144;
      if (state === 'lookup') { p.headY -= 1; p.eyes = 'up'; }
    } else if (state === 'walk') {
      const cyc = Math.floor(f * 0.22) % 6;
      const stride = [0, 2, 3, 0, -2, -3][cyc];
      const bob = [0, -1, 0, 0, -1, 0][cyc];
      p.bodyBob = bob;
      p.headY = 9 + bob;
      p.torsoY = 18 + bob;
      p.leftLegX = 15 + stride;
      p.rightLegX = 17 - stride;
      p.leftLegY = 28 - (stride > 0 ? 1 : 0);
      p.rightLegY = 28 - (stride < 0 ? 1 : 0);
      p.armFrontX = 18 - Math.round(stride * 0.6);
      p.armBackX = 13 + Math.round(stride * 0.6);
      p.tailWave = Math.sin(f * 0.25) * 2.2;
      p.tailLift = -1;
    } else if (state === 'run') {
      const cyc = Math.floor(f * 0.34) % 8;
      const stride = [0, 3, 4, 2, 0, -3, -4, -2][cyc];
      const bob = [0, -1, -2, -1, 0, -1, -2, -1][cyc];
      p.leanX = 1;
      p.bodyBob = bob;
      p.headX = 17; p.headY = 9 + bob;
      p.torsoX = 16; p.torsoY = 18 + bob;
      p.leftLegX = 15 + stride;
      p.rightLegX = 17 - stride;
      p.leftLegY = 28 - (stride > 1 ? 2 : 0);
      p.rightLegY = 28 - (stride < -1 ? 2 : 0);
      p.armFrontX = 19 - Math.round(stride * 0.8);
      p.armFrontY = 19 + bob;
      p.armBackX = 12 + Math.round(stride * 0.8);
      p.armBackY = 19 + bob;
      p.tailLift = -2;
      p.tailWave = Math.sin(f * 0.42) * 2.5;
    } else if (state === 'brake' || state === 'turn') {
      p.leanX = -2;
      p.headX = 15; p.headY = 10;
      p.torsoX = 15; p.torsoY = 19;
      p.leftLegX = 19; p.leftLegY = 28;
      p.rightLegX = 14; p.rightLegY = 28;
      p.armFrontX = 12; p.armFrontY = 20;
      p.tailLift = -2; p.tailWave = 2;
      p.eyes = 'focus';
    } else if (state === 'jump' || state === 'ascend') {
      p.headX = 16; p.headY = 7;
      p.torsoX = 16; p.torsoY = 16;
      p.leftLegX = 18; p.leftLegY = 25;
      p.rightLegX = 14; p.rightLegY = 27;
      p.armFrontX = 20; p.armFrontY = 15;
      p.armBackX = 12; p.armBackY = 17;
      p.tailLift = 2;
    } else if (state === 'djump') {
      p.headX = 16; p.headY = 6;
      p.torsoX = 16; p.torsoY = 15;
      p.leftLegX = 19; p.leftLegY = 24;
      p.rightLegX = 13; p.rightLegY = 25;
      p.armFrontX = 21; p.armFrontY = 13;
      p.armBackX = 11; p.armBackY = 13;
      p.tailLift = 3;
      p.eyes = 'happy';
    } else if (state === 'fall' || state === 'wall') {
      p.headX = 16; p.headY = 8;
      p.torsoX = 16; p.torsoY = 17;
      p.leftLegX = 14; p.leftLegY = 27;
      p.rightLegX = 18; p.rightLegY = 26;
      p.armFrontX = 20; p.armFrontY = 14;
      p.armBackX = 11; p.armBackY = 15;
      p.tailLift = -4;
      p.tailWave = Math.sin(f * 0.35) * 2;
    } else if (state === 'land') {
      p.crouch = 2;
      p.headX = 16; p.headY = 11;
      p.torsoX = 16; p.torsoY = 20;
      p.leftLegX = 13; p.leftLegY = 28;
      p.rightLegX = 19; p.rightLegY = 28;
      p.armFrontX = 20; p.armFrontY = 22;
      p.tailLift = -2;
    } else if (state === 'dash') {
      p.leanX = 4;
      p.headX = 20; p.headY = 12;
      p.torsoX = 17; p.torsoY = 20;
      p.leftLegX = 11; p.leftLegY = 27;
      p.rightLegX = 17; p.rightLegY = 27;
      p.armFrontX = 23; p.armFrontY = 19;
      p.armBackX = 10; p.armBackY = 21;
      p.tailLift = -3;
      p.tailWave = Math.sin(f * 0.7) * 1.5;
      p.eyes = 'focus';
      p.dashTrail = true;
    } else if (state === 'crouch') {
      p.crouch = 6;
      p.headX = 17; p.headY = 15;
      p.torsoX = 16; p.torsoY = 23;
      p.leftLegX = 14; p.leftLegY = 29;
      p.rightLegX = 18; p.rightLegY = 29;
      p.armFrontX = 19; p.armFrontY = 24;
      p.armBackX = 13; p.armBackY = 24;
      p.tailLift = 0;
    } else if (state === 'hurt') {
      p.leanX = -3;
      p.headX = 14; p.headY = 10;
      p.torsoX = 15; p.torsoY = 19;
      p.leftLegX = 13; p.leftLegY = 27;
      p.rightLegX = 18; p.rightLegY = 28;
      p.armFrontX = 11; p.armFrontY = 16;
      p.armBackX = 20; p.armBackY = 17;
      p.eyes = 'hurt';
      p.mouth = 'open';
    } else if (state === 'recover') {
      p.headX = 15; p.headY = 10;
      p.torsoX = 16; p.torsoY = 19;
      p.leftLegX = 14; p.leftLegY = 28;
      p.rightLegX = 18; p.rightLegY = 28;
      p.eyes = 'focus';
    } else if (state === 'interact') {
      p.headX = 17; p.headY = 9;
      p.torsoX = 16; p.torsoY = 18;
      p.armFrontX = 22; p.armFrontY = 18;
      p.reach = true;
    } else if (state === 'talk') {
      const cyc = Math.floor(f * 0.16) % 4;
      p.headY = 9 + (cyc === 2 ? 1 : 0);
      p.torsoY = 18;
      p.mouth = (cyc === 1 || cyc === 3) ? 'talk' : 'none';
      p.armFrontX = 20; p.armFrontY = 19 - (cyc % 2);
    } else if (state === 'victory' || state === 'emote') {
      const bounce = Math.floor(f * 0.18) % 2;
      p.headX = 16; p.headY = 8 - bounce;
      p.torsoX = 16; p.torsoY = 17 - bounce;
      p.armFrontX = 21; p.armFrontY = 12 - bounce;
      p.armBackX = 11; p.armBackY = 13 - bounce;
      p.eyes = 'happy';
      p.mouth = 'smile';
      p.tailLift = -2;
    }

    return p;
  },

  // Dibuja un rectángulo alineado al grid pixel-art local (ox, oy en 32x36)
  _px(ctx2, x, y, w, h, color) {
    ctx2.fillStyle = color;
    ctx2.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  },

  // Render principal modular de 6 capas sobre coordenadas de mundo/canvas
  draw(ctx2, x, y, state, frame, emotion = 'ira', facing = 1, alpha = 1, scale = 1, acc = null, fx = null) {
    const P_EM = this._EMOTION_HAIR[emotion] || this._EMOTION_HAIR.ira;
    const outfitId = (acc && acc.outfit && this._OUTFIT_STYLES[acc.outfit]) ? acc.outfit : 'standard';
    const scarfId = (acc && acc.scarf && this._SCARF_STYLES[acc.scarf]) ? acc.scarf : 'default';
    const hatId = (acc && acc.hat) ? acc.hat : 'none';

    const outfit = this._OUTFIT_STYLES[outfitId];
    const scarf = this._SCARF_STYLES[scarfId] || { main: P_EM.scarf, light: P_EM.light, dark: P_EM.dark };
    const pose = this._pose(state, frame, facing);

    // Tamaño lógico 32x36 anclado a los pies del hitbox (18x26)
    const drawScale = scale * 1.18;
    const hitW = 18 * scale;
    const hitH = 26 * scale;
    const cx = x + hitW / 2;
    const footY = y + hitH;

    const sx = (fx && typeof fx.scaleX === 'number') ? fx.scaleX : 1;
    const sy = (fx && typeof fx.scaleY === 'number') ? fx.scaleY : 1;

    ctx2.save();
    ctx2.globalAlpha = alpha;
    ctx2.imageSmoothingEnabled = false;
    ctx2.translate(Math.round(cx), Math.round(footY));
    ctx2.scale((facing < 0 ? -1 : 1) * drawScale * sx, drawScale * sy);
    // Origen local: (0, 0) = centro pies; convertimos grid 32x36 (pie en y=34) -> translate(-16, -34)
    ctx2.translate(-16, -34);

    const OUT = '#141824';
    const SKIN = '#f2d0b6';
    const SKIN_SH = '#d6a98b';
    const BOOT = '#1f2533';
    const BOOT_SOLE = '#434d63';
    const PANTS = '#202938';

    // ---- CAPA 0: MELENA TRASERA + COLA DE BUFANDA ----
    const hx = pose.headX;
    const hy = pose.headY;
    const tx = pose.torsoX;
    const ty = pose.torsoY;
    const wave = Math.round(pose.tailWave);

    // Melena trasera fluida
    this._px(ctx2, hx - 7, hy + 2, 5, 11, OUT);
    this._px(ctx2, hx - 6, hy + 3, 4, 9, P_EM.dark);
    this._px(ctx2, hx - 6, hy + 3, 3, 5, P_EM.main);
    if (pose.dashTrail || state === 'run') {
      this._px(ctx2, hx - 10, hy + 5 + wave, 4, 5, P_EM.dark);
      this._px(ctx2, hx - 9, hy + 6 + wave, 3, 3, P_EM.main);
    }

    // Cola flotante de la bufanda (detrás del torso)
    const stx = tx - 7;
    const sty = ty - 1 + pose.tailLift;
    this._px(ctx2, stx - 4, sty + wave, 6, 4, OUT);
    this._px(ctx2, stx - 3, sty + 1 + wave, 5, 2, scarf.dark);
    this._px(ctx2, stx - 2, sty + 1 + wave, 3, 1, scarf.main);
    this._px(ctx2, stx - 6, sty + 2 + wave, 3, 3, OUT);
    this._px(ctx2, stx - 5, sty + 3 + wave, 2, 1, scarf.light);

    // ---- CAPA 1: PIERNAS, BOTAS, BRAZO TRASERO Y CABEZA ----
    // Brazo trasero
    this._px(ctx2, pose.armBackX - 1, pose.armBackY - 1, 4, 7, OUT);
    this._px(ctx2, pose.armBackX, pose.armBackY, 2, 4, outfit.dark);
    this._px(ctx2, pose.armBackX, pose.armBackY + 4, 2, 2, SKIN_SH);

    // Pierna trasera (izquierda) y bota
    this._px(ctx2, pose.leftLegX - 1, pose.leftLegY - 2, 4, 8, OUT);
    this._px(ctx2, pose.leftLegX, pose.leftLegY - 1, 2, 3, PANTS);
    this._px(ctx2, pose.leftLegX, pose.leftLegY + 2, 3, 3, BOOT);
    this._px(ctx2, pose.leftLegX, pose.leftLegY + 4, 3, 1, BOOT_SOLE);

    // Pierna delantera (derecha) y bota
    this._px(ctx2, pose.rightLegX - 1, pose.rightLegY - 2, 4, 8, OUT);
    this._px(ctx2, pose.rightLegX, pose.rightLegY - 1, 2, 3, PANTS);
    this._px(ctx2, pose.rightLegX, pose.rightLegY + 2, 3, 3, BOOT);
    this._px(ctx2, pose.rightLegX, pose.rightLegY + 4, 3, 1, BOOT_SOLE);

    // ---- CAPA 2: ATUENDO MODULAR (8 SILUETAS REALES) ----
    const coatH = (outfit.kind === 'trench' || outfit.kind === 'dress' || outfit.kind === 'starcoat') ? 11 :
                  (outfit.kind === 'bomber' ? 7 : 9);
    const coatTop = ty - 2;
    this._px(ctx2, tx - 5, coatTop - 1, 10, coatH + 2, OUT);
    this._px(ctx2, tx - 4, coatTop, 8, coatH, outfit.main);
    // Luz clave superior-izquierda + sombra derecha/inferior
    this._px(ctx2, tx - 4, coatTop, 3, Math.max(3, coatH - 2), outfit.light);
    this._px(ctx2, tx + 2, coatTop + 1, 2, coatH - 1, outfit.dark);

    // Detalles propios de cada atuendo
    if (outfit.kind === 'jacket' || outfit.kind === 'uniform') {
      // Correa diagonal del reproductor de casete analógico + botones de latón
      this._px(ctx2, tx - 3, coatTop + 1, 2, 2, outfit.trim);
      this._px(ctx2, tx - 1, coatTop + 3, 2, 2, outfit.trim);
      this._px(ctx2, tx + 1, coatTop + 5, 2, 2, outfit.trim);
      // Casete / Walkman compacto en la cadera
      this._px(ctx2, tx + 2, coatTop + 6, 3, 3, OUT);
      this._px(ctx2, tx + 3, coatTop + 7, 1, 1, '#e8dac0');
    } else if (outfit.kind === 'trench') {
      this._px(ctx2, tx - 2, coatTop + 2, 1, 1, outfit.trim);
      this._px(ctx2, tx + 1, coatTop + 2, 1, 1, outfit.trim);
      this._px(ctx2, tx - 2, coatTop + 5, 1, 1, outfit.trim);
      this._px(ctx2, tx + 1, coatTop + 5, 1, 1, outfit.trim);
      this._px(ctx2, tx - 4, coatTop + coatH - 2, 8, 1, outfit.trim);
    } else if (outfit.kind === 'vest') {
      // Camisa clara interior + chaleco de archivista
      this._px(ctx2, tx - 1, coatTop, 2, coatH - 1, outfit.trim);
      this._px(ctx2, tx - 3, coatTop + 5, 2, 2, outfit.dark);
    } else if (outfit.kind === 'hoodie') {
      // Bolsillo canguro + cordones claros
      this._px(ctx2, tx - 3, coatTop + 5, 6, 3, outfit.dark);
      this._px(ctx2, tx - 1, coatTop + 1, 1, 3, outfit.trim);
      this._px(ctx2, tx + 1, coatTop + 1, 1, 3, outfit.trim);
    } else if (outfit.kind === 'dress') {
      // Falda plisada con vuelo y ribete claro
      this._px(ctx2, tx - 6, coatTop + 6, 12, 6, OUT);
      this._px(ctx2, tx - 5, coatTop + 7, 10, 4, outfit.main);
      this._px(ctx2, tx - 5, coatTop + 10, 10, 1, outfit.trim);
    } else if (outfit.kind === 'starcoat') {
      // Constelación sutil dorada en el borde
      this._px(ctx2, tx - 3, coatTop + 7, 1, 1, outfit.trim);
      this._px(ctx2, tx, coatTop + 9, 1, 1, outfit.trim);
      this._px(ctx2, tx + 2, coatTop + 6, 1, 1, outfit.trim);
    } else if (outfit.kind === 'bomber') {
      this._px(ctx2, tx - 4, coatTop + coatH - 1, 8, 1, outfit.trim);
    }

    // Brazo delantero
    this._px(ctx2, pose.armFrontX - 1, pose.armFrontY - 1, 4, 7, OUT);
    this._px(ctx2, pose.armFrontX, pose.armFrontY, 2, 4, outfit.light);
    this._px(ctx2, pose.armFrontX, pose.armFrontY + 4, 2, 2, SKIN);

    // ---- CABEZA Y ROSTRO EXPRESIVO ----
    this._px(ctx2, hx - 5, hy - 4, 11, 11, OUT);
    this._px(ctx2, hx - 4, hy - 3, 9, 9, SKIN);
    this._px(ctx2, hx - 4, hy + 4, 9, 2, SKIN_SH); // sombra barbilla
    // Rubor cálido sutil
    this._px(ctx2, hx + 2, hy + 2, 2, 1, '#e6a593');

    // Ojos expresivos
    if (pose.blink) {
      this._px(ctx2, hx - 1, hy + 1, 2, 1, OUT);
      this._px(ctx2, hx + 3, hy + 1, 2, 1, OUT);
    } else if (pose.eyes === 'hurt') {
      this._px(ctx2, hx - 1, hy, 2, 2, OUT);
      this._px(ctx2, hx + 3, hy, 2, 2, OUT);
      this._px(ctx2, hx, hy + 1, 1, 1, '#fff');
    } else if (pose.eyes === 'happy') {
      this._px(ctx2, hx - 1, hy, 2, 1, OUT);
      this._px(ctx2, hx + 3, hy, 2, 1, OUT);
    } else {
      const ey = pose.eyes === 'up' ? hy - 1 : hy;
      this._px(ctx2, hx - 1, ey, 2, 3, OUT);
      this._px(ctx2, hx + 3, ey, 2, 3, OUT);
      // Brillo de vida en la pupila
      this._px(ctx2, hx - 1, ey, 1, 1, '#ffffff');
      this._px(ctx2, hx + 3, ey, 1, 1, '#ffffff');
      this._px(ctx2, hx, ey + 2, 1, 1, P_EM.eye);
      this._px(ctx2, hx + 4, ey + 2, 1, 1, P_EM.eye);
      if (pose.eyes === 'focus') {
        this._px(ctx2, hx - 1, ey - 1, 2, 1, P_EM.dark);
        this._px(ctx2, hx + 3, ey - 1, 2, 1, P_EM.dark);
      }
    }

    // Boca animada en talk / hurt / victory
    if (pose.mouth === 'talk') {
      this._px(ctx2, hx + 1, hy + 4, 2, 1, '#7a3e38');
    } else if (pose.mouth === 'open') {
      this._px(ctx2, hx + 1, hy + 3, 2, 2, '#7a3e38');
    } else if (pose.mouth === 'smile') {
      this._px(ctx2, hx + 1, hy + 4, 3, 1, '#9c564c');
    }

    // ---- CAPA 3: CABELLO FRONTAL Y FLEQUILLO EMOCIONAL ----
    this._px(ctx2, hx - 6, hy - 6, 13, 5, OUT);
    this._px(ctx2, hx - 5, hy - 5, 11, 4, P_EM.main);
    this._px(ctx2, hx - 4, hy - 5, 6, 2, P_EM.light);
    this._px(ctx2, hx + 3, hy - 4, 3, 3, P_EM.dark);
    // Flequillo asimétrico y patilla
    this._px(ctx2, hx - 5, hy - 2, 3, 6, P_EM.main);
    this._px(ctx2, hx - 4, hy - 2, 1, 4, P_EM.light);
    this._px(ctx2, hx - 2, hy - 2, 2, 2, P_EM.main);
    this._px(ctx2, hx + 1, hy - 2, 3, 1, P_EM.main);
    this._px(ctx2, hx + 4, hy - 2, 2, 3, P_EM.dark);

    // ---- CAPA 4: BUFANDA FRONTAL Y AURICULARES EN CUELLO ----
    const ny = ty - 3;
    this._px(ctx2, tx - 5, ny - 1, 11, 4, OUT);
    this._px(ctx2, tx - 4, ny, 9, 2, scarf.main);
    this._px(ctx2, tx - 3, ny, 4, 1, scarf.light);
    this._px(ctx2, tx + 2, ny + 1, 3, 1, scarf.dark);
    // Detalle analógico de auriculares de la cinta descansando al costado del cuello
    this._px(ctx2, tx + 3, ny, 2, 3, '#1e2836');
    this._px(ctx2, tx + 4, ny + 1, 1, 1, '#dfbf7b');

    // ---- CAPA 5: ACCESORIO DE CABEZA (ANCLADO DINÁMICAMENTE A headAnchor) ----
    const crownY = hy - 6;
    if (hatId === 'cap') {
      // Gorra de estación retrofuturista con visera dirigida hacia facing
      this._px(ctx2, hx - 5, crownY - 2, 11, 4, OUT);
      this._px(ctx2, hx - 4, crownY - 1, 9, 2, '#2d3f52');
      this._px(ctx2, hx - 3, crownY - 1, 5, 1, '#4d6a87');
      this._px(ctx2, hx + 1, crownY, 2, 1, '#dfbf7b'); // insignia latón
      // Visera delantera
      this._px(ctx2, hx + 1, crownY + 1, 8, 2, OUT);
      this._px(ctx2, hx + 2, crownY + 1, 6, 1, '#1b2633');
    } else if (hatId === 'beanie') {
      // Gorro tejido con doblez crema y pompón
      this._px(ctx2, hx - 5, crownY - 3, 11, 5, OUT);
      this._px(ctx2, hx - 4, crownY - 2, 9, 3, scarf.main);
      this._px(ctx2, hx - 3, crownY - 2, 4, 1, scarf.light);
      this._px(ctx2, hx - 5, crownY, 11, 2, '#efe2c6');
      this._px(ctx2, hx - 1, crownY - 5, 3, 2, OUT);
      this._px(ctx2, hx, crownY - 4, 1, 1, '#efe2c6');
    } else if (hatId === 'flower') {
      // Flor del Andén sobre la sien derecha
      this._px(ctx2, hx + 2, crownY, 4, 3, OUT);
      this._px(ctx2, hx + 2, crownY + 1, 2, 1, '#68a37b');
      this._px(ctx2, hx + 3, crownY - 2, 4, 4, OUT);
      this._px(ctx2, hx + 4, crownY - 1, 2, 2, '#f09c8e');
      this._px(ctx2, hx + 4, crownY, 1, 1, '#f7df94');
    } else if (hatId === 'crown') {
      // Diadema de latón analógico
      this._px(ctx2, hx - 4, crownY - 3, 9, 4, OUT);
      this._px(ctx2, hx - 3, crownY - 1, 7, 2, '#dfbf7b');
      this._px(ctx2, hx - 3, crownY - 3, 1, 2, '#f7df94');
      this._px(ctx2, hx, crownY - 4, 1, 3, '#f7df94');
      this._px(ctx2, hx + 3, crownY - 3, 1, 2, '#f7df94');
      this._px(ctx2, hx, crownY - 1, 1, 1, P_EM.scarf);
    } else if (hatId === 'halo') {
      // Aro luminoso analógico flotando suavemente sobre la coronilla
      const bobH = Math.round(Math.sin(frame * 0.12));
      this._px(ctx2, hx - 5, crownY - 4 + bobH, 11, 2, '#f7e4a3');
      this._px(ctx2, hx - 4, crownY - 5 + bobH, 9, 1, '#c9a45c');
      this._px(ctx2, hx - 3, crownY - 4 + bobH, 7, 1, '#ffffff');
    }

    // Flash de impacto / invulnerabilidad limpio sin perder silueta
    if (fx && fx.flash > 0) {
      ctx2.globalAlpha = Math.min(0.75, alpha * 0.7);
      ctx2.fillStyle = fx.flashColor || '#fff5dc';
      ctx2.fillRect(hx - 6, hy - 6, 14, 34);
    }

    ctx2.restore();
    return true;
  },
};

// Conectar transparentemente el motor multicapa a NARA_PNG para que Gameplay,
// Personalizar, Cinemáticas y Retratos usen el nuevo diseño unificado.
if (typeof NARA_PNG !== 'undefined') {
  NARA_PNG._legacyTryDraw = NARA_PNG.tryDraw;
  NARA_PNG.tryDraw = function(ctx2, x, y, state, frame, emotion, facing, alpha = 1, scale = 1, acc = null, fx = null) {
    return NaraRework.draw(ctx2, x, y, state, frame, emotion, facing, alpha, scale, acc, fx);
  };
}
window.NaraRework = NaraRework;
