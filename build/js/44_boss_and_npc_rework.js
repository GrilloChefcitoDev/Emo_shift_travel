/* ============================================================
   EMO-SHIFT TRAVEL — MÓDULO 44: REDISEÑO DE 4 JEFES Y 7 NPCS
   ------------------------------------------------------------
   Unifica el lenguaje visual pixel-art analógico-liminal
   (contorno #141824, luz cálida sup-izq, sombra fría inf-der):
     1. 4 Bosses rehechos con estados completos (idle, prepare,
        charge, attack, hurt, recover, defeat) y evolución visual
        por fase, conservando intactos Boss.w/h y sus patrones:
          - menor    : Eco Menor (espectro de altavoz y manto rasgado)
          - guardian : Guardián del Silencio (autómata monolítico de estación)
          - espejo   : Espejo Roto (relicario prismático de vidrio y cinta)
          - final    : La Voz Original (director coronado de las 4 frecuencias)
     2. 7 Sprites pixel-art únicos para los habitantes y almas:
          - tomas      : Proyección de Tomás (cálido, auriculares, brillo memoria)
          - relojero   : Don Aurelio (monóculo latón, chaleco, reloj bolsillo)
          - lira       : Lira (manto con capucha y farol ámbar)
          - maquinista : El Maquinista Silencioso (gabardina, gorra y señal)
          - mateo      : Mateo (suéter parchado, gorro, morral de boletos)
          - carmen     : Doña Carmen (delantal de quiosco, lentes, libreta)
          - beto       : Beto (técnico de casetes, mangas dobladas, grabadora)
   ============================================================ */
"use strict";

const BossRework = {
  _px(cc, x, y, w, h, col) {
    cc.fillStyle = col;
    cc.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  },

  _canvas(w, h) {
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    return cv;
  },

  render(type, dir = 'east', fi = 0, emotion = 'ira', state = 'idle') {
    const info = (typeof EMOTION_INFO !== 'undefined' && EMOTION_INFO[emotion]) || { glow: '#d9644a' };
    const phase = (typeof Boss !== 'undefined' && Boss.phase) ? Boss.phase : 1;
    const t = (typeof Game !== 'undefined' && Game.time) ? Game.time : fi * 12;
    const W = 64, H = 72;
    const cv = this._canvas(W, H);
    const cc = cv.getContext('2d');
    cc.imageSmoothingEnabled = false;

    const OUT = '#121622';
    const isAttack = (state === 'attack' || state === 'charge');
    const isPrep = (state === 'prepare');
    const isHurt = (state === 'hurt');
    const isRecover = (state === 'recover');
    const isDefeat = (state === 'defeat');
    const bob = isDefeat ? 4 : Math.round(Math.sin(t * 0.08 + fi) * (isPrep ? 1 : 2));
    const shakeX = isHurt ? ((Math.floor(t) % 2 === 0) ? -2 : 2) : (isPrep ? ((Math.floor(t / 2) % 2 === 0) ? -1 : 1) : 0);

    cc.save();
    if (dir === 'west') { cc.translate(W, 0); cc.scale(-1, 1); }
    cc.translate(shakeX, bob);

    if (type === 'menor') {
      // ECO MENOR — Espectro alto de máscara de carbón, corona de frecuencia y manto rasgado
      const cloak = isHurt ? '#874848' : '#262336';
      const cloakL = isHurt ? '#b56e6e' : '#3d3954';
      const mask = '#e6dac0';
      const glow = isRecover ? '#76b5ab' : (isAttack ? '#ff8b66' : info.glow);

      // Corona analógica flotante
      const cy = 6 - (isPrep ? 2 : 0);
      this._px(cc, 22, cy, 20, 4, OUT);
      this._px(cc, 24, cy + 1, 16, 2, glow);
      this._px(cc, 30, cy - 3, 4, 4, '#f0d79a');
      if (phase >= 2) {
        this._px(cc, 16, cy + 3, 4, 2, glow);
        this._px(cc, 44, cy + 3, 4, 2, glow);
      }

      // Cabeza / máscara hendida
      this._px(cc, 19, 13, 26, 20, OUT);
      this._px(cc, 21, 15, 22, 16, cloakL);
      this._px(cc, 23, 17, 18, 12, mask);
      this._px(cc, 23, 25, 18, 4, '#bfb093');
      // Ojos / rejilla de sonido
      this._px(cc, 26, 20, 4, 4, OUT);
      this._px(cc, 34, 20, 4, 4, OUT);
      this._px(cc, 27, 21, 2, 2, isHurt ? '#fff' : glow);
      this._px(cc, 35, 21, 2, 2, isHurt ? '#fff' : glow);
      if (isAttack) {
        // Boca resonante abierta
        this._px(cc, 29, 25, 6, 3, OUT);
        this._px(cc, 30, 26, 4, 1, glow);
      }

      // Manto rasgado de estación + núcleo vulnerable
      this._px(cc, 15, 32, 34, 28, OUT);
      this._px(cc, 17, 34, 30, 24, cloak);
      this._px(cc, 17, 34, 10, 20, cloakL);
      // Tiras inferiores rasgadas
      for (let i = 0; i < 4; i++) {
        const tx = 17 + i * 8;
        const th = 7 + ((i + Math.floor(t / 10)) % 2) * 3;
        this._px(cc, tx, 56, 6, th, OUT);
        this._px(cc, tx + 1, 56, 4, th - 1, cloak);
      }
      // Núcleo pectoral de cinta/brasa
      this._px(cc, 27, 39, 10, 10, OUT);
      this._px(cc, 29, 41, 6, 6, glow);
      if (isRecover) {
        this._px(cc, 28, 40, 8, 8, '#fff2c2');
      }
      // Brazos extendidos en ataque
      const armY = isAttack ? 32 : (isPrep ? 28 : 38);
      this._px(cc, 46, armY, 12, 7, OUT);
      this._px(cc, 47, armY + 1, 10, 5, cloakL);
      this._px(cc, 54, armY + 2, 4, 3, glow);
    } else if (type === 'guardian') {
      // GUARDIÁN DEL SILENCIO — Coloso monolítico de ladrillo, latón y compuerta sellada
      const stone = isHurt ? '#875c54' : '#4a3d35';
      const stoneL = isHurt ? '#b5877e' : '#6e5c50';
      const stoneD = '#29211d';
      const brass = '#c9a45c';
      const core = isRecover ? '#9be0d6' : (isAttack ? '#ff8b66' : '#d97757');

      // Hombros colosales y casco monolítico
      this._px(cc, 10, 12, 44, 48, OUT);
      this._px(cc, 12, 14, 40, 44, stone);
      this._px(cc, 12, 14, 14, 40, stoneL);
      this._px(cc, 40, 16, 12, 40, stoneD);
      // Marco superior de latón analógico (como portal de estación)
      this._px(cc, 12, 14, 40, 4, brass);
      this._px(cc, 18, 8, 28, 6, OUT);
      this._px(cc, 20, 10, 24, 4, stoneL);
      // Visor estrecho con ojos encendidos
      this._px(cc, 18, 22, 28, 7, OUT);
      this._px(cc, 22, 24, 6, 3, isHurt ? '#fff' : core);
      this._px(cc, 36, 24, 6, 3, isHurt ? '#fff' : core);
      // Compuerta del pecho con núcleo (se abre en recover o fase 2+)
      this._px(cc, 22, 34, 20, 16, OUT);
      this._px(cc, 24, 36, 16, 12, stoneD);
      if (isRecover || isAttack || phase >= 2) {
        this._px(cc, 26, 38, 12, 8, core);
        this._px(cc, 29, 40, 6, 4, '#fff2c2');
      } else {
        this._px(cc, 24, 36, 7, 12, stoneL);
        this._px(cc, 33, 36, 7, 12, stone);
        this._px(cc, 31, 36, 2, 12, brass);
      }
      // Puños pesados
      const fistDrop = isAttack ? 8 : (isPrep ? -6 : 0);
      this._px(cc, 2, 36 + fistDrop, 12, 18, OUT);
      this._px(cc, 4, 38 + fistDrop, 8, 14, stoneL);
      this._px(cc, 4, 48 + fistDrop, 8, 3, brass);
      this._px(cc, 50, 36 + fistDrop, 12, 18, OUT);
      this._px(cc, 52, 38 + fistDrop, 8, 14, stone);
      this._px(cc, 52, 48 + fistDrop, 8, 3, brass);
      // Base de piernas firmes
      this._px(cc, 14, 58, 14, 10, OUT);
      this._px(cc, 16, 58, 10, 8, stoneD);
      this._px(cc, 36, 58, 14, 10, OUT);
      this._px(cc, 38, 58, 10, 8, stoneD);
    } else if (type === 'espejo') {
      // ESPEJO ROTO — Relicario de cristal plateado con marco de latón fracturado y fragmentos orbitales
      const glass = isHurt ? '#f7d8dc' : '#8ea7b5';
      const glassL = '#d5e6ed';
      const glassD = '#394c5c';
      const frame = '#c9a45c';
      const pulse = isRecover ? '#f5e59d' : (isAttack ? '#c8baf2' : '#8f7ec4');

      // Fragmentos flotantes a los costados
      const orbit = Math.round(Math.sin(t * 0.12) * 3);
      this._px(cc, 5, 22 + orbit, 8, 14, OUT);
      this._px(cc, 7, 24 + orbit, 4, 10, glassL);
      this._px(cc, 51, 24 - orbit, 8, 14, OUT);
      this._px(cc, 53, 26 - orbit, 4, 10, glass);

      // Cuerpo prismático en rombo estilizado de cristal (marco de espejo de estación)
      this._px(cc, 17, 10, 30, 48, OUT);
      this._px(cc, 19, 12, 26, 44, frame);
      this._px(cc, 21, 14, 22, 40, glassD);
      this._px(cc, 22, 15, 12, 36, glass);
      this._px(cc, 23, 16, 5, 20, glassL);
      // Grieta central dorada (kintsugi / cinta)
      this._px(cc, 32, 16, 2, 10, frame);
      this._px(cc, 30, 26, 2, 8, frame);
      this._px(cc, 33, 34, 2, 14, frame);
      // Ojo / lente central de refracción
      this._px(cc, 26, 26, 12, 10, OUT);
      this._px(cc, 28, 28, 8, 6, pulse);
      this._px(cc, 31, 30, 2, 2, '#ffffff');
      // Punta inferior prismática
      this._px(cc, 25, 58, 14, 8, OUT);
      this._px(cc, 27, 58, 10, 6, glass);
    } else {
      // LA VOZ ORIGINAL — Director coronado del Umbral con 4 cintas/frecuencias emocionales
      const robe = isHurt ? '#7a3f4e' : '#1e1b30';
      const robeL = '#342f52';
      const gold = '#e2bf72';
      const goldL = '#fbf0c8';
      const cols = ['#d9644a', '#5fa89f', '#8f7ec4', '#ccb664'];

      // Halo dial analógico detrás de la cabeza
      this._px(cc, 18, 4, 28, 24, OUT);
      this._px(cc, 20, 6, 24, 20, '#2a2442');
      this._px(cc, 22, 8, 20, 2, gold);
      // Corona de 3 agujas de frecuencia
      this._px(cc, 23, 2, 3, 8, goldL);
      this._px(cc, 30, 0, 4, 10, goldL);
      this._px(cc, 38, 2, 3, 8, goldL);

      // Rostro sereno en máscara de marfil y latón
      this._px(cc, 23, 13, 18, 15, OUT);
      this._px(cc, 25, 15, 14, 11, '#e8dac0');
      this._px(cc, 27, 19, 3, 3, OUT);
      this._px(cc, 34, 19, 3, 3, OUT);
      this._px(cc, 28, 20, 1, 1, info.glow);
      this._px(cc, 35, 20, 1, 1, info.glow);

      // Hombreras y túnica solemne
      this._px(cc, 12, 28, 40, 36, OUT);
      this._px(cc, 14, 30, 36, 32, robe);
      this._px(cc, 14, 30, 12, 28, robeL);
      this._px(cc, 12, 28, 40, 4, gold);

      // 4 bandas de emoción encendidas en el pecho
      for (let i = 0; i < 4; i++) {
        const activeBand = (i < Math.min(4, phase + 1));
        this._px(cc, 20 + i * 6, 37, 4, 14, activeBand ? cols[i] : '#2b283d');
      }
      // Brazos directores en gesto amplio durante ataque
      const lift = isAttack ? -8 : (isPrep ? -4 : 0);
      this._px(cc, 4, 34 + lift, 10, 14, OUT);
      this._px(cc, 6, 36 + lift, 6, 10, robeL);
      this._px(cc, 50, 34 + lift, 10, 14, OUT);
      this._px(cc, 52, 36 + lift, 6, 10, robeL);
      this._px(cc, 52, 44 + lift, 6, 3, goldL);
    }

    if (isDefeat) {
      cc.globalAlpha = 0.45;
      cc.fillStyle = '#fbf0c8';
      cc.fillRect(10, 12, 44, 48);
    }

    cc.restore();
    return cv;
  },
};

// Conectar BossRework directamente a BOSS_PX_SPRITES para unificar los 4 jefes
if (typeof BOSS_PX_SPRITES !== 'undefined') {
  BOSS_PX_SPRITES.get = function(type, dir, fi, emotion, state = 'idle') {
    return BossRework.render(type, dir, fi, emotion, state);
  };
}

// ============================================================
// 7 SPRITES PIXEL-ART ÚNICOS PARA ALMAS Y HABITANTES DEL ANDÉN
// ============================================================
const NPCRework = {
  _px(cc, x, y, w, h, col) {
    cc.fillStyle = col;
    cc.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  },

  drawNPC(ctx2, id, footCenterX, footY, facing = 1, t = 0, emotion = 'ira', scaleMul = 1) {
    const OUT = '#141824';
    const bob = Math.round(Math.sin(t * 0.06) * 0.8);
    const scale = 1.2 * (Number(scaleMul) || 1);

    ctx2.save();
    ctx2.imageSmoothingEnabled = false;
    ctx2.translate(Math.round(footCenterX), Math.round(footY));
    ctx2.scale((facing < 0 ? -1 : 1) * scale, scale);
    ctx2.translate(-14, -34);

    if (id === 'tomas') {
      // PROYECCIÓN DE TOMÁS — Hermano mayor afectivo: aura tibia de memoria,
      // chaqueta abierta, cabello despeinado y auriculares de la cinta al cuello.
      const shimmer = 0.86 + Math.sin(t * 0.09) * 0.10;
      ctx2.globalAlpha = shimmer;
      // Piernas y tenis
      this._px(ctx2, 10, 25, 4, 9, OUT); this._px(ctx2, 11, 26, 2, 6, '#263447'); this._px(ctx2, 11, 31, 3, 2, '#d6ccb8');
      this._px(ctx2, 15, 25, 4, 9, OUT); this._px(ctx2, 16, 26, 2, 6, '#263447'); this._px(ctx2, 16, 31, 3, 2, '#d6ccb8');
      // Chaqueta cálida abierta sobre camiseta clara
      this._px(ctx2, 8, 13 + bob, 13, 13, OUT);
      this._px(ctx2, 9, 14 + bob, 11, 11, '#3b5763');
      this._px(ctx2, 9, 14 + bob, 4, 10, '#547a8a');
      this._px(ctx2, 13, 15 + bob, 3, 10, '#e8dac0');
      // Auriculares colgando en el cuello (motivo de la cinta)
      this._px(ctx2, 10, 13 + bob, 8, 3, '#1d2430');
      this._px(ctx2, 10, 14 + bob, 2, 3, '#dfbf7b');
      this._px(ctx2, 16, 14 + bob, 2, 3, '#dfbf7b');
      // Cabeza y sonrisa cálida
      this._px(ctx2, 9, 3 + bob, 11, 11, OUT);
      this._px(ctx2, 10, 4 + bob, 9, 9, '#efc9ad');
      this._px(ctx2, 12, 7 + bob, 2, 2, OUT);
      this._px(ctx2, 16, 7 + bob, 2, 2, OUT);
      this._px(ctx2, 13, 11 + bob, 3, 1, '#9c5a4c');
      // Cabello castaño despeinado
      this._px(ctx2, 8, 1 + bob, 13, 5, OUT);
      this._px(ctx2, 9, 2 + bob, 11, 3, '#5c3b2e');
      this._px(ctx2, 10, 2 + bob, 5, 1, '#855844');
      this._px(ctx2, 8, 4 + bob, 3, 4, '#5c3b2e');
      // Motas tibias de recuerdo flotando cerca
      ctx2.globalAlpha = 0.55;
      const my = Math.round(Math.sin(t * 0.08) * 3);
      this._px(ctx2, 5, 9 + my, 2, 2, '#f0d79a');
      this._px(ctx2, 22, 14 - my, 2, 2, '#7ec4cf');
    } else if (id === 'relojero') {
      // DON AURELIO — Relojero mayor: sombrero bajo, monóculo de latón, bigote gris y chaleco con cadena
      this._px(ctx2, 10, 25, 4, 9, OUT); this._px(ctx2, 11, 26, 2, 7, '#2a262b');
      this._px(ctx2, 15, 25, 4, 9, OUT); this._px(ctx2, 16, 26, 2, 7, '#2a262b');
      this._px(ctx2, 8, 13 + bob, 13, 13, OUT);
      this._px(ctx2, 9, 14 + bob, 11, 11, '#5c4936');
      this._px(ctx2, 9, 14 + bob, 4, 10, '#7d644b');
      // Cadena de reloj de bolsillo en latón
      this._px(ctx2, 11, 18 + bob, 7, 1, '#f0d79a');
      this._px(ctx2, 15, 19 + bob, 3, 3, '#dfbf7b');
      // Cabeza + bigote blanco + monóculo
      this._px(ctx2, 9, 4 + bob, 11, 10, OUT);
      this._px(ctx2, 10, 5 + bob, 9, 8, '#e3be9e');
      this._px(ctx2, 11, 10 + bob, 7, 2, '#d8d5cc'); // bigote
      this._px(ctx2, 12, 7 + bob, 2, 2, OUT);
      this._px(ctx2, 15, 6 + bob, 4, 4, '#dfbf7b'); // monóculo
      this._px(ctx2, 16, 7 + bob, 2, 2, '#9be0d6');
      // Boina/sombrero de relojero
      this._px(ctx2, 8, 2 + bob, 13, 3, OUT);
      this._px(ctx2, 9, 3 + bob, 11, 2, '#3d3126');
    } else if (id === 'lira') {
      // LIRA — Niña del farol: silueta más baja, manto violeta con capucha y farol ámbar en la mano
      this._px(ctx2, 11, 27, 3, 7, OUT); this._px(ctx2, 12, 28, 1, 5, '#2b243b');
      this._px(ctx2, 15, 27, 3, 7, OUT); this._px(ctx2, 16, 28, 1, 5, '#2b243b');
      // Manto acampanado
      this._px(ctx2, 8, 16 + bob, 13, 12, OUT);
      this._px(ctx2, 9, 17 + bob, 11, 10, '#5a497a');
      this._px(ctx2, 9, 17 + bob, 4, 9, '#7d68a6');
      this._px(ctx2, 9, 25 + bob, 11, 2, '#c9a45c');
      // Capucha y rostro atento
      this._px(ctx2, 9, 7 + bob, 11, 10, OUT);
      this._px(ctx2, 10, 8 + bob, 9, 8, '#5a497a');
      this._px(ctx2, 12, 10 + bob, 6, 5, '#f0ccb0');
      this._px(ctx2, 14, 11 + bob, 2, 2, OUT);
      this._px(ctx2, 17, 11 + bob, 1, 2, OUT);
      // Farol ámbar sostenido adelante
      this._px(ctx2, 20, 19 + bob, 5, 7, OUT);
      this._px(ctx2, 21, 20 + bob, 3, 5, '#f5d47a');
      this._px(ctx2, 22, 21 + bob, 1, 3, '#ffffff');
    } else if (id === 'maquinista') {
      // EL MAQUINISTA SILENCIOSO — Alto, gabardina oscura de tránsito, gorra de visor con insignia y linterna señal
      this._px(ctx2, 10, 24, 4, 10, OUT); this._px(ctx2, 11, 25, 2, 8, '#171c26');
      this._px(ctx2, 15, 24, 4, 10, OUT); this._px(ctx2, 16, 25, 2, 8, '#171c26');
      this._px(ctx2, 7, 11 + bob, 15, 16, OUT);
      this._px(ctx2, 8, 12 + bob, 13, 14, '#242c38');
      this._px(ctx2, 8, 12 + bob, 4, 13, '#384659');
      this._px(ctx2, 13, 13 + bob, 2, 12, '#c9a45c'); // botonadura central
      // Cabeza y gorra de maquinista
      this._px(ctx2, 9, 2 + bob, 11, 10, OUT);
      this._px(ctx2, 10, 4 + bob, 9, 7, '#d9b598');
      this._px(ctx2, 13, 6 + bob, 2, 2, OUT);
      this._px(ctx2, 17, 6 + bob, 2, 2, OUT);
      this._px(ctx2, 8, 0 + bob, 14, 4, OUT);
      this._px(ctx2, 9, 1 + bob, 11, 2, '#1f2938');
      this._px(ctx2, 13, 1 + bob, 3, 1, '#f0d79a');
      // Señal de latón en mano
      this._px(ctx2, 21, 17 + bob, 4, 8, OUT);
      this._px(ctx2, 22, 19 + bob, 2, 4, '#d9644a');
    } else if (id === 'mateo') {
      // MATEO — Adolescente viajero con suéter parchado, gorro tejido y morral de boletos
      this._px(ctx2, 10, 25, 4, 9, OUT); this._px(ctx2, 11, 26, 2, 7, '#2d3b42');
      this._px(ctx2, 15, 25, 4, 9, OUT); this._px(ctx2, 16, 26, 2, 7, '#2d3b42');
      this._px(ctx2, 8, 14 + bob, 13, 12, OUT);
      this._px(ctx2, 9, 15 + bob, 11, 10, '#4d6b57');
      this._px(ctx2, 10, 17 + bob, 4, 3, '#c99755'); // parche en el suéter
      this._px(ctx2, 16, 20 + bob, 4, 4, '#7d5239'); // morral lateral
      this._px(ctx2, 9, 5 + bob, 11, 10, OUT);
      this._px(ctx2, 10, 6 + bob, 9, 8, '#d9ab89');
      this._px(ctx2, 12, 9 + bob, 2, 2, OUT);
      this._px(ctx2, 16, 9 + bob, 2, 2, OUT);
      // Gorro rojo ladrillo
      this._px(ctx2, 9, 2 + bob, 11, 4, OUT);
      this._px(ctx2, 10, 3 + bob, 9, 2, '#b85340');
      this._px(ctx2, 10, 5 + bob, 9, 1, '#e8dac0');
    } else if (id === 'carmen') {
      // DOÑA CARMEN — Cuidadora del puesto de objetos perdidos: moño gris, lentes, delantal cálido y libreta
      this._px(ctx2, 10, 26, 4, 8, OUT); this._px(ctx2, 11, 27, 2, 6, '#362e33');
      this._px(ctx2, 15, 26, 4, 8, OUT); this._px(ctx2, 16, 27, 2, 6, '#362e33');
      this._px(ctx2, 7, 14 + bob, 15, 13, OUT);
      this._px(ctx2, 8, 15 + bob, 13, 11, '#7d4d4d');
      this._px(ctx2, 10, 16 + bob, 9, 10, '#efe2c6'); // delantal crema
      this._px(ctx2, 12, 20 + bob, 5, 3, '#c9a45c'); // libreta en bolsillo
      this._px(ctx2, 9, 5 + bob, 11, 10, OUT);
      this._px(ctx2, 10, 6 + bob, 9, 8, '#e3b89a');
      // Lentes redondos
      this._px(ctx2, 11, 8 + bob, 3, 2, '#2d3f52');
      this._px(ctx2, 15, 8 + bob, 3, 2, '#2d3f52');
      this._px(ctx2, 12, 8 + bob, 1, 1, '#d5e6ed');
      this._px(ctx2, 16, 8 + bob, 1, 1, '#d5e6ed');
      // Cabello canoso recogido en moño
      this._px(ctx2, 7, 3 + bob, 12, 4, OUT);
      this._px(ctx2, 8, 4 + bob, 10, 2, '#c8c4bc');
      this._px(ctx2, 6, 5 + bob, 3, 3, '#c8c4bc');
    } else {
      // BETO — Técnico joven de casetes: chaqueta sin mangas, mangas remangadas, cinta en la mano
      this._px(ctx2, 10, 25, 4, 9, OUT); this._px(ctx2, 11, 26, 2, 7, '#222b38');
      this._px(ctx2, 15, 25, 4, 9, OUT); this._px(ctx2, 16, 26, 2, 7, '#222b38');
      this._px(ctx2, 8, 14 + bob, 13, 12, OUT);
      this._px(ctx2, 9, 15 + bob, 11, 10, '#364152');
      this._px(ctx2, 10, 16 + bob, 9, 3, '#8f7ec4'); // franja técnica
      this._px(ctx2, 9, 22 + bob, 11, 2, '#c9a45c'); // cinturón herramientas
      this._px(ctx2, 9, 5 + bob, 11, 10, OUT);
      this._px(ctx2, 10, 6 + bob, 9, 8, '#d4a383');
      this._px(ctx2, 12, 9 + bob, 2, 2, OUT);
      this._px(ctx2, 16, 9 + bob, 2, 2, OUT);
      // Cabello oscuro corto + banda en la frente
      this._px(ctx2, 8, 2 + bob, 13, 5, OUT);
      this._px(ctx2, 9, 3 + bob, 11, 3, '#1f232e');
      this._px(ctx2, 10, 6 + bob, 9, 1, '#5fa89f');
    }

    ctx2.restore();
  },
};

window.BossRework = BossRework;
window.NPCRework = NPCRework;
