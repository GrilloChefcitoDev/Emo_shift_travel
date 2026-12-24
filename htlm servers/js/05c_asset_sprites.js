/* ============================================================
   EMO-SHIFT TRAVEL v9.0 — MÓDULO 5c: CRIATURAS Y OBJETOS
   ------------------------------------------------------------
   Registro de ENEMIGOS y de objetos de escena. Todos los sprites
   viven en 05_world_data.js (RLE) y se pintan con SpriteEngine
   (05c2_sprite_engine.js) — nada de imágenes externas.

   LAS 7 ESPECIES (cada una con IA y tamaño distintos, v9 MÁS
   GRANDES: se dibujan a 1.5x su tamaño base):
     brasita  (e_brasa)  terrestre rápida — brasa saltarina
     gotita   (e_gota)   terrestre lenta  — gota que resbala
     voltio   (e_voltio) voladora veloz  — chispa eléctrica
     petalo   (e_petalo) voladora serena — pétalo flotante
     ferrus   (e_ferrus) terrestre acorazada — golem pequeño
     hueso    (e_hueso)  voladora errante — cráneo
     ratico   (e_ratico) terrestre ágil   — rata del andén

   ¿CÓMO AÑADIR UNA ESPECIE?
   1. Añade su sprite RLE a WORLD_DATA (05_world_data.js).
   2. Añade su entrada en SPECIES con modo/tamaños.
   3. Asígnala a niveles en LEVEL_ENEMY_VARIANTS. Listo: cargar,
      colisionar y dibujar funciona automáticamente.
   ============================================================ */
"use strict";

// ------------------------------------------------------------
// ESPECIES — key de WORLD_DATA + estadísticas de juego.
//   mode     'ground' patrulla el suelo | 'fly' flota senoidal
//   fps      velocidad de animación (frames por tick de 0.01s)
//   h        ALTO de dibujo en pantalla (v9: 1.5x el tamaño v8)
//   hitW/hitH caja de daño JUSTA (coherente con el dibujo grande)
//   speedMul multiplica la velocidad de patrulla base
// ------------------------------------------------------------
const SPECIES = {
  // v11 — velocidades revisadas por especie/rol. Antes varias especies
  // (gotita 0.70, ferrus 0.50, hueso 0.90, petalo 0.95) se sentían
  // dormidas: apenas presionaban. Ahora:
  //   brasita  → пресa rápida (presiona sin ser injusta) 1.25→1.35
  //   gotita   → lenta PERO con propósito: resbala a tu lado   0.70→0.85
  //   voltio   → voladora veloz, alcanzable con salto+dash    1.35 (sin cambio)
  //   petalo   → voladora serena que deriva hacia ti         0.95→1.10
  //   ferrus   → acorazada: lenta a propósito (bloquea rutas) 0.50 (intencional)
  //   hueso    → cráneo errante con picos de velocidad       0.90→1.05
  //   ratico   → ágil del andén                              1.15→1.25
  //   farolín  → criatura terrestre original, compacta y legible
  brasita:  { key:'e_brasa',  n:7, mode:'ground', role:'chaser',    hp:1, fps:0.14, h:30, hitW:26, hitH:24, speedMul:1.35, name:'Brasita'  },
  gotita:   { key:'e_gota',   n:7, mode:'ground', role:'zone',      hp:1, fps:0.10, h:27, hitW:26, hitH:20, speedMul:0.85, name:'Gotita'   },
  voltio:   { key:'e_voltio', n:6, mode:'fly',    role:'ambusher',  hp:1, fps:0.16, h:30, hitW:28, hitH:22, speedMul:1.35, name:'Voltio'   },
  petalo:   { key:'e_petalo', n:6, mode:'fly',    role:'flyer',     hp:1, fps:0.12, h:30, hitW:26, hitH:24, speedMul:1.10, name:'Pétalo'   },
  ferrus:   { key:'e_ferrus', n:6, mode:'ground', role:'defensive', hp:1, fps:0.08, h:27, hitW:30, hitH:22, speedMul:0.55, name:'Ferrus'   },
  hueso:    { key:'e_hueso',  n:7, mode:'fly',    role:'ambusher',  hp:1, fps:0.12, h:30, hitW:24, hitH:24, speedMul:1.05, name:'Hueso'    },
  ratico:   { key:'e_ratico', n:5, mode:'ground', role:'patrol',    hp:1, fps:0.16, h:24, hitW:28, hitH:18, speedMul:1.25, name:'Ratico'   },
  farolin:  { key:'e_ratico', n:2, mode:'ground', role:'support',   hp:1, fps:0.10, h:28, hitW:26, hitH:22, speedMul:0.85, name:'Farolín'  },
  // Reconstrucción v2 — 2 nuevos arquetipos originales: atacante a distancia y élite/minijefe
  centella:  { key:'e_voltio', n:6, mode:'fly',    role:'ranged',   hp:1, fps:0.14, h:30, hitW:26, hitH:24, speedMul:0.75, name:'Centella'  },
  centinela: { key:'e_ferrus', n:6, mode:'ground', role:'elite',    hp:3, fps:0.09, h:36, hitW:34, hitH:30, speedMul:0.65, name:'Centinela' },
};

// Compatibilidad: 15_level_manager y 07_player leen ENEMY_SPRITES
const ENEMY_SPRITES = SPECIES;

// El 'eco' fantasma (dibujado a mano en el render) sigue existiendo
// en los niveles secretos, donde la historia habla literalmente de ecos.
const GHOST_VARIANTS = ['eco'];

// ------------------------------------------------------------
// QUÉ CRIATURA HABITA CADA NIVEL (coherente con su tema)
// v12.4 — Farolín es el enemigo ADICIONAL de los niveles
// normales (no sustituye a la especie temática): LEVEL_MIX trae
// una segunda especie que aparece en posiciones alternas de E,
// así cada mapa tiene dos criaturas con roles distintos.
// ------------------------------------------------------------
const LEVEL_ENEMY_VARIANTS = {
  L1:'ratico',   L2:'brasita',  L3:'voltio',
  L4:'gotita',   L5:'gotita',   L6:'hueso',
  L7:'voltio',   L8:'voltio',   L9:'hueso',
  L10:'petalo',  L11:'petalo',  L12:'ferrus',
  L13:'voltio',  L14:'petalo',
  L15:'ferrus',  L16:'brasita',
  L17:'ferrus',  L18:'ratico',  L19:'brasita',
  L20:'gotita',  L21:'brasita',
  S1:'eco',      S2:'eco',      S3:'eco',      S4:'eco',
};

// Segunda especie por nivel (mezcla): los índices de E pares usan
// la variante principal; los impares, la secundaria. Los jefes
// NO se mezclan (sus criaturas de arena ya están ajustadas a mano).
const LEVEL_ENEMY_MIX = {
  L1:'farolin',   L2:'farolin',   L4:'farolin',   L5:'farolin',
  L7:'centella',  L8:'centella',  L10:'farolin',  L11:'centinela',
  L13:'centinela', L14:'centella', L15:'farolin',  L16:'farolin',
  L17:'centinela', L18:'centella', L19:'farolin',  L20:'farolin',
  L21:'centella',  L22:'centinela', L23:'farolin',  L24:'centinela',
  S2:'centella',   S4:'centinela', S6:'centinela',
};

// ------------------------------------------------------------
// OBJETOS DE ESCENA (props de estación en WORLD_DATA) por emoción.
// Se colocan de forma determinista en drawGroundDecor (14_render).
// ------------------------------------------------------------
const LEVEL_PROPS = {
  ira:     ['barrel','sign','gear0','crate'],
  calma:   ['plant_calma','bench','plant_alegria','crate'],
  miedo:   ['plant_miedo','poster','gear2','barrel'],
  alegria: ['plant_alegria','bench','plant_calma','sign'],
  neutral: ['bench','vending','sign','plant_calma'],
};

// ------------------------------------------------------------
// HELPERS DE DIBUJO
// ------------------------------------------------------------

// Dibuja UN frame de una criatura/objeto de WORLD_DATA con volteo y
// escala. (sx,sy) = esquina sup-izq del dibujo ya escalado.
function drawSpeciesFrame(key, idx, sx, sy, dw, dh, flip){
  const D = WORLD_DATA[key];
  if(!D) return false;
  const cv = SpriteEngine.worldCanvas(key, Math.max(0, Math.min(idx, D.frames.length-1)));
  if(!cv) return false;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if(flip){
    ctx.translate(sx + dw/2, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(cv, -dw/2, sy, dw, dh);
  } else {
    ctx.drawImage(cv, sx, sy, dw, dh);
  }
  ctx.restore();
  return true;
}

// Índice de frame animado de una criatura (determinista por entidad)
function enemyFrameIndex(e, def){
  const t = Game.time * def.fps + (e.phase || 0) * 4;
  return Math.floor(t) % def.n;
}
