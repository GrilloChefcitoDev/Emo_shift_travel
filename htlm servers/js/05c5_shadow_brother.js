/* ============================================================
   EMO-SHIFT TRAVEL v9.7 — MÓDULO 5c5: LA SOMBRA DEL HERMANO
   ------------------------------------------------------------
   Sprite procedural (pixel-art) de la Sombra del hermano de Nara.
   Diseñado para tener identidad propia y reutilizable en
   cinemáticas y futuras escenas del juego.

   Características visuales:
   - Silueta alta y delgada (más alta que Nara, ~38 px vs ~30).
   - Color base azul petróleo oscuro (#1F2A38) + aura lavanda.
   - Contorno más oscuro (#0E1520) para legibilidad.
   - Sin cara detallada — solo dos puntos de luz pálidos como ojos.
   - Bufanda flotante larga para movimiento (igual que Nara, pero
     en tonos morados en vez de rojos).
   - Capa/regusto de partículas oscuras al moverse.

   Animaciones (procedurales, calculadas por frame):
   - appear  : fade-in desde 0 con aura creciente (60 frames = 1s)
   - idle    : respiración muy sutil + bufanda ondeando
   - walk    : pasos laterales (mismos frames que idle, con offset)
   - vanish  : fade-out con partículas que se dispersan

   NO usa recursos externos: es sprite original creado en código
   con drawImage sobre un canvas en memoria, cacheado por (anim,dir).
   ============================================================ */
"use strict";

const SHADOW_BROTHER = {
  // Dimensiones del canvas interno (lienzo del sprite)
  frameW: 36,
  frameH: 44,
  baseline: 42,           // Y del frame donde están los pies
  drawScale: 1.0,         // escala base al dibujar

  // Caché de canvas por animación + dirección
  cache: {},

  // Colores del personaje (paleta v9.7 atmosférica)
  colors: {
    outline:    '#0E1520',   // contorno muy oscuro
    body:       '#1F2A38',   // cuerpo azul petróleo oscuro
    bodyLight:  '#2E3D52',   // cuerpo más claro (sombras)
    bodyHi:     '#3A4F6B',   // iluminación lateral
    scarf:      '#5A4A7A',   // bufanda morada
    scarfHi:    '#7A6AAA',   // bufanda clara
    eye:        '#E8DDC4',   // ojos marfil cálido
    aura:       '#8E7CAE',   // aura lavanda apagada
    particle:   '#6E5A8E',   // partículas oscuras
  },

  // Dibuja el sprite base (silueta estática) en un canvas dado.
  // Se llama UNA vez por (anim, dir) y se cachea.
  _drawBase(ctx2, anim, dir){
    const W = this.frameW, H = this.frameH;
    const C = this.colors;
    const flip = (dir === 'west');
    if(flip){
      ctx2.save();
      ctx2.translate(W, 0);
      ctx2.scale(-1, 1);
    }
    // El recuerdo se lee por la silueta del sprite, sin placa ni halo detrás.
    // --- silueta: cuerpo alto y delgado ---
    // Coordenadas relativas al frame; baseline = 42 (pies).
    // Cabeza (y=4 a y=14)
    ctx2.fillStyle = C.outline;
    ctx2.fillRect(13, 4, 10, 11);  // contorno cabeza
    ctx2.fillStyle = C.body;
    ctx2.fillRect(14, 5, 8, 9);    // cabeza rellena
    // Pelo (un poco más largo que Nara, cayendo por detrás)
    ctx2.fillStyle = C.outline;
    ctx2.fillRect(12, 5, 1, 12);  // mechón izquierdo
    ctx2.fillRect(22, 5, 1, 10);   // mechón derecho
    ctx2.fillStyle = C.bodyLight;
    ctx2.fillRect(15, 6, 2, 3);   // sombra de pelo a la izquierda
    // Ojos: dos puntos marfil
    ctx2.fillStyle = C.eye;
    ctx2.fillRect(15, 9, 1, 1);   // ojo izq
    ctx2.fillRect(20, 9, 1, 1);    // ojo der
    // Cuello
    ctx2.fillStyle = C.outline;
    ctx2.fillRect(16, 14, 4, 2);
    // Torso (y=16 a y=30)
    ctx2.fillStyle = C.outline;
    ctx2.fillRect(11, 16, 14, 15); // contorno torso
    ctx2.fillStyle = C.body;
    ctx2.fillRect(12, 17, 12, 13);// torso relleno
    // Iluminación lateral (lado izquierdo más claro)
    ctx2.fillStyle = C.bodyHi;
    ctx2.fillRect(12, 17, 2, 13);
    ctx2.fillStyle = C.bodyLight;
    ctx2.fillRect(14, 17, 1, 13);
    // Bufanda: banda horizontal en y=18-20, color morado
    ctx2.fillStyle = C.scarf;
    ctx2.fillRect(11, 18, 14, 3);
    ctx2.fillStyle = C.scarfHi;
    ctx2.fillRect(11, 18, 14, 1);
    // Bufanda colgando (larga, a la derecha si mira east)
    ctx2.fillStyle = C.scarf;
    ctx2.fillRect(22, 20, 2, 14);  // parte colgante
    ctx2.fillStyle = C.scarfHi;
    ctx2.fillRect(22, 20, 1, 14);
    // Brazos (delgados, a los lados)
    ctx2.fillStyle = C.outline;
    ctx2.fillRect(9, 18, 2, 12);   // brazo izq contorno
    ctx2.fillRect(25, 18, 2, 12);  // brazo der contorno
    ctx2.fillStyle = C.body;
    ctx2.fillRect(9, 18, 1, 12);   // brazo izq
    ctx2.fillRect(26, 18, 1, 12);  // brazo der
    // Piernas (y=30 a y=42, los pies en baseline)
    ctx2.fillStyle = C.outline;
    ctx2.fillRect(13, 30, 4, 13);  // pierna izq contorno
    ctx2.fillRect(19, 30, 4, 13);  // pierna der contorno
    ctx2.fillStyle = C.body;
    ctx2.fillRect(14, 30, 2, 12);  // pierna izq
    ctx2.fillRect(20, 30, 2, 12);  // pierna der
    // Pies (un poco más anchos que las piernas)
    ctx2.fillStyle = C.outline;
    ctx2.fillRect(12, 41, 5, 2);    // pie izq contorno
    ctx2.fillRect(19, 41, 5, 2);    // pie der contorno
    ctx2.fillStyle = C.bodyLight;
    ctx2.fillRect(12, 41, 5, 1);     // pie izq
    ctx2.fillRect(19, 41, 5, 1);    // pie der

    if(flip) ctx2.restore();
  },

  // Obtiene (o crea) el canvas cacheado para (anim, dir)
  _getCanvas(anim, dir){
    const key = anim + '|' + dir;
    if(this.cache[key]) return this.cache[key];
    const cv = document.createElement('canvas');
    cv.width = this.frameW;
    cv.height = this.frameH;
    const ctx2 = cv.getContext('2d');
    ctx2.imageSmoothingEnabled = false;
    this._drawBase(ctx2, anim, dir);
    this.cache[key] = cv;
    return cv;
  },

  // Dibuja la Sombra en pantalla. Misma firma que drawNara para que
  // se pueda llamar desde cualquier render:
  //   drawShadowBrother(ctx, x, y, anim, frame, facing, alpha, scale, fx)
  //   x,y = esquina sup-izq del hitbox conceptual (~18x30)
  //   anim = 'appear' | 'idle' | 'walk' | 'vanish'
  //   frame = contador continuo (animTime o uno dedicado)
  //   fx = { bob, tilt } (squash/stretch no aplicados: la Sombra es
  //        etérea, no física)
  drawShadowBrother(ctx, x, y, anim, frame, facing=1, alpha=1, scale=1, fx=null){
    const dir = facing < 0 ? 'west' : 'east';
    const cv = this._getCanvas(anim, dir);
    if(!cv) return;

    const s = this.drawScale * (scale || 1);
    const drawW = this.frameW * s;
    const drawH = this.frameH * s;
    // Anclaje al centro del hitbox (suponemos hitbox ~18 de ancho)
    const cx = x + 9 * (scale || 1);
    const footY = y + 30 * (scale || 1);  // altura conceptual del personaje
    const dx = cx - drawW/2;
    const dy = footY - this.baseline * s;

    ctx.save();
    ctx.imageSmoothingEnabled = false;

    // Animaciones especiales: appear = fade-in, vanish = fade-out
    let effAlpha = alpha;
    if(anim === 'appear'){
      // Fade-in en ~60 frames (1s)
      const t = Math.min(1, frame / 60);
      effAlpha *= t;
    } else if(anim === 'vanish'){
      // Fade-out en ~40 frames
      const t = Math.min(1, frame / 40);
      effAlpha *= (1 - t);
    }

    // Bob muy sutil para idle (respiración)
    let bobOff = 0;
    if(anim === 'idle'){
      bobOff = Math.sin(frame * 0.05) * 0.5;
    } else if(anim === 'walk'){
      // Pasos: ligero balanceo
      bobOff = Math.abs(Math.sin(frame * 0.18)) * 1.5;
    }

    ctx.globalAlpha = effAlpha;
    if(fx && fx.tilt) ctx.rotate(fx.tilt);
    ctx.drawImage(cv, dx, dy + bobOff, drawW, drawH);

    // Partículas de sombra para vanish
    if(anim === 'vanish' && frame % 4 === 0 && effAlpha > 0.1){
      ctx.globalAlpha = effAlpha * 0.5;
      ctx.fillStyle = this.colors.particle;
      for(let i=0; i<6; i++){
        const a = (i/6)*Math.PI*2 + frame*0.1;
        const r = 8 + frame * 0.5;
        ctx.fillRect(cx + Math.cos(a)*r - 1, footY - drawH/2 + Math.sin(a)*r - 1, 2, 2);
      }
    }

    ctx.restore();
  }
};

// Función global para llamar desde cinemáticas u otros módulos.
function drawShadowBrother(ctx, x, y, anim, frame, facing, alpha, scale, fx){
  return SHADOW_BROTHER.drawShadowBrother(ctx, x, y, anim, frame, facing, alpha, scale, fx);
}
