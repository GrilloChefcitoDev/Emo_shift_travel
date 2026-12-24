/* ============================================================
   EMO-SHIFT TRAVEL v5.0 — MÓDULO 9: ARTE DEL MUNDO
   ------------------------------------------------------------
   Todo el aspecto visual del escenario, recreado con pixel-art
   propio inspirado en la referencia "Tile Map 1" y los objetos
   Zroth (estilo chibi: tierras cálidas, piedras redondeadas,
   césped con brillos y contornos oscuros).

   CONTENIDO:
   1. TILE_PAL        — paletas de suelo por emoción (con mezcla)
   2. drawGroundTile  — el nuevo bloque de tierra con piedras
   3. drawGroundDecor — hierba/flores/hongos que REACCIONAN al jugador
   4. FAROL GUIA      — objeto-guía con panel grande de ayuda
   5. TREN            — objeto independiente en espacio-mundo
   ============================================================ */
"use strict";

// ============================================================
// 1) PALETAS DE SUELO POR EMOCIÓN
// Cada emoción tiñe la tierra, las piedras y el césped. La mezcla
// suave entre emociones usa emotionBlend (igual que el cielo).
// v13.29 — Part 2: paletas refinadas para consistencia pixel-art,
// mejor lectura de tiles, y transiciones de emoción más suaves.
// ============================================================
// Paleta de ambiente independiente de EMOTION_INFO: la escena cambia de tono,
// pero se conserva el tratamiento cromático original del personaje principal.
const SCENE_PALETTE_BASE = {
  ira:     { skyTop:'#1e1418', skyBot:'#1e1418', parallaxFar:'#2c1d24', parallaxMid:'#261920', glow:'#d89060', accent:'#c05030' },
  calma:   { skyTop:'#122028', skyBot:'#122028', parallaxFar:'#1a2d35', parallaxMid:'#17282f', glow:'#8ab0a0', accent:'#4c827a' },
  miedo:   { skyTop:'#1a1a26', skyBot:'#1a1a26', parallaxFar:'#262534', parallaxMid:'#20212e', glow:'#a898b8', accent:'#786890' },
  alegria: { skyTop:'#1e221a', skyBot:'#1e221a', parallaxFar:'#2a2d22', parallaxMid:'#23261e', glow:'#c8bc70', accent:'#a09450' },
  neutral: { skyTop:'#182028', skyBot:'#182028', parallaxFar:'#222830', parallaxMid:'#1a2228', glow:'#b89c60', accent:'#9888a8' }
};

// Cada mundo tiene una base cromática propia. La emoción sigue aportando
// acentos reconocibles, pero ya no hace que todos los mundos compartan el
// mismo cielo y la misma silueta ambiental.
const WORLD_SCENE_PALETTE = {
  1:{ skyTop:'#0d141d', skyBot:'#15202e', parallaxFar:'#1c293a', parallaxMid:'#172230' }, // estación y barrio (índigo-pizarra cálido)
  2:{ skyTop:'#0d1a24', skyBot:'#142632', parallaxFar:'#1b3440', parallaxMid:'#162b35' }, // canales y vapor
  3:{ skyTop:'#121424', skyBot:'#1b1e32', parallaxFar:'#252840', parallaxMid:'#1e2135' }, // archivos y espejos
  4:{ skyTop:'#181a24', skyBot:'#23242e', parallaxFar:'#2f3038', parallaxMid:'#262730' }, // azoteas y viento
  5:{ skyTop:'#0f1322', skyBot:'#171d32', parallaxFar:'#212944', parallaxMid:'#1a2238' }  // umbral y rutas secretas
};

// drawBackground consulta SCENE_PALETTE por emoción. El getter conserva ese
// contrato y añade el bioma a partir del mundo ya declarado en cada nivel.
const SCENE_PALETTE = new Proxy(SCENE_PALETTE_BASE, {
  get(base, emotion){
    const mood = base[emotion];
    if(!mood || typeof emotion !== 'string') return mood;
    const world = Game.currentLevel?.world || 1;
    const region = WORLD_SCENE_PALETTE[world] || WORLD_SCENE_PALETTE[1];
    return {
      skyTop: lerpColor(region.skyTop, mood.skyTop, 0.2),
      skyBot: lerpColor(region.skyBot, mood.skyBot, 0.2),
      parallaxFar: lerpColor(region.parallaxFar, mood.parallaxFar, 0.16),
      parallaxMid: lerpColor(region.parallaxMid, mood.parallaxMid, 0.16),
      glow: mood.glow,
      accent: mood.accent
    };
  }
});

const TILE_PAL = {
  // v13.29 — Part 2: paletas refinadas para consistencia pixel-art.
  // Cada emoción mantiene identidad clara con mejor contraste y legibilidad.
  // Valores ajustados: mayor saturación en acentos, bordes más definidos,
  // césped con mejor lectura de "sobre" vs "debajo".
  ira:     { dirt:'#6c4048', dirtD:'#38242c', dirtL:'#845058', stone:'#9c6c74', stoneL:'#b4848c', stoneD:'#644048', grass:'#6a8a5c', grassD:'#445c46', grassL:'#8ea270' },
  calma:   { dirt:'#385862', dirtD:'#243c46', dirtL:'#4c7078', stone:'#7a949c', stoneL:'#98afb2', stoneD:'#4c6a72', grass:'#5a8e82', grassD:'#3a645c', grassL:'#88b49c' },
  miedo:   { dirt:'#4c465e', dirtD:'#2e2d40', dirtL:'#645e74', stone:'#8c829c', stoneL:'#aaa6ad', stoneD:'#5e5a70', grass:'#726c8a', grassD:'#4c4a64', grassL:'#9690a6' },
  alegria: { dirt:'#5c5038', dirtD:'#38362a', dirtL:'#746848', stone:'#989270', stoneL:'#b2a888', stoneD:'#686048', grass:'#8a9850', grassD:'#5c6c40', grassL:'#acb878' },
  neutral: { dirt:'#4a4c50', dirtD:'#2c343a', dirtL:'#64686c', stone:'#888c90', stoneL:'#a4a8a6', stoneD:'#5c6268', grass:'#748a74', grassD:'#4e6658', grassL:'#98aa8a' },
};

// Variantes de material por mundo. Mantienen el mismo sombreado y lectura
// de tile, con cambios moderados de piedra, tierra y vegetación.
// v13.29 — Part 2: identidades de mundo más marcadas, mejor cohesión visual.
const WORLD_TILE_PAL = {
  1:{ dirt:'#4a3f46',dirtD:'#27222c',dirtL:'#6b5a5f',stone:'#7c7884',stoneL:'#a4a0aa',stoneD:'#454350',grass:'#638764',grassD:'#365242',grassL:'#90b57c',flower:'#e09282',mushroom:'#c76c54',trim:'#e6c273' },
  2:{ dirt:'#364c56',dirtD:'#1e2d36',dirtL:'#526e78',stone:'#6e8994',stoneL:'#98b4bd',stoneD:'#3a515c',grass:'#548c7e',grassD:'#2d5752',grassL:'#84bda8',flower:'#d8b896',mushroom:'#9c7862',trim:'#7ec4cf' },
  3:{ dirt:'#433e54',dirtD:'#252233',dirtL:'#625b78',stone:'#7c768f',stoneL:'#a6a0ba',stoneD:'#48445c',grass:'#5c7d78',grassD:'#344f50',grassL:'#88aba0',flower:'#c998b2',mushroom:'#a06e64',trim:'#b8a6d6' },
  4:{ dirt:'#594a44',dirtD:'#322828',dirtL:'#7d675c',stone:'#948578',stoneL:'#bda996',stoneD:'#594e48',grass:'#7a8f5c',grassD:'#485c3a',grassL:'#a8be7a',flower:'#e6ad7a',mushroom:'#b87654',trim:'#e8dc8e' },
  5:{ dirt:'#373c50',dirtD:'#1e2232',dirtL:'#545c76',stone:'#727a94',stoneL:'#9ea6bf',stoneD:'#3e445c',grass:'#547d7a',grassD:'#2c4c50',grassL:'#82b0a8',flower:'#c29ec4',mushroom:'#96707a',trim:'#e6c273' }
};

// Devuelve la paleta de suelo actual, mezclando la emoción anterior
// con la nueva durante la transición (emotionBlend 0..1)
function tilePal(){
  const blend = Player.emotionBlend;
  const world = Game.currentLevel?.world || 1;
  const region = WORLD_TILE_PAL[world] || WORLD_TILE_PAL[1];
  const moodA = TILE_PAL[Player.prevEmotion] || TILE_PAL.neutral;
  const moodB = TILE_PAL[Player.emotion]  || TILE_PAL.neutral;
  const tintAmount = 0.24;
  const a = {}, b = {};
  for(const k in region){
    const moodKey = k==='flower'||k==='mushroom' ? null : k;
    a[k] = moodKey && moodA[moodKey] ? lerpColor(region[k], moodA[moodKey], tintAmount) : region[k];
    b[k] = moodKey && moodB[moodKey] ? lerpColor(region[k], moodB[moodKey], tintAmount) : region[k];
  }
  if(blend >= 1) return b;
  const out = {};
  for(const k in b) out[k] = lerpColor(a[k], b[k], blend);
  return out;
}

// Hash determinista -> [0,1). Con la misma semilla siempre sale lo mismo,
// así las piedras y decoraciones no "parpadean" entre frames.
function tileRand(a, b, c){
  // Semilla estable por bioma: repetir una ruta mantiene el mismo arte,
  // mientras dos mundos distintos no repiten el patrón de piedras/props.
  const world = Game.currentLevel?.world || 1;
  let h = ((a+world*37)*374761393 + (b+world*19)*668265263 + (c+world*53)*2147483647) | 0;
  h = (h ^ (h >> 13)) | 0;
  h = Math.imul(h, 1274126177);
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

// ============================================================
// 2) SUELO UNIFICADO TERRARIA x VOXEL 2D (tile 28x28)
// - Corrige el antiguo bug de ctx.clearRect (agujeros en el terreno).
// - Mampostería biselada 4-tonos con luz arriba-izquierda, oclusión
//   de contacto bajo el césped y contorno nítido #141824 en bordes.
// ============================================================
function drawGroundTile(sx, sy, tx, ty, P){
  const T = CFG.TILE;
  const world = Game.currentLevel?.world || 1;
  const above = tileAt(tx, ty-1), below = tileAt(tx, ty+1);
  const leftT = tileAt(tx-1, ty), rightT = tileAt(tx+1, ty);
  const exposedTop   = !(above==='#' || above==='B');
  const exposedBot   = !(below==='#' || below==='B');
  const exposedLeft  = !(leftT==='#' || leftT==='B');
  const exposedRight = !(rightT==='#' || rightT==='B');

  // 1) Base sólida de tierra/mampostería (jamás clearRect)
  ctx.fillStyle = P.dirt;
  ctx.fillRect(sx, sy, T, T);

  // 2) Bloques biselados de mampostería 2D-Voxel (2 hiladas con luz superior-izquierda)
  const jx1 = (tx % 2 === 0) ? 10 : 18;
  const jx2 = (tx % 2 === 0) ? 20 : 8;
  // Mortero oscuro
  ctx.fillStyle = P.dirtD;
  ctx.fillRect(sx, sy + 13, T, 1);
  ctx.fillRect(sx, sy + 26, T, 1);
  ctx.fillRect(sx + jx1, sy + 1, 1, 12);
  ctx.fillRect(sx + jx2, sy + 14, 1, 12);
  // Bisel superior claro en cada bloque (volumen facetado)
  ctx.fillStyle = P.dirtL;
  ctx.globalAlpha = 0.52;
  ctx.fillRect(sx + 1, sy + 14, jx2 - 2, 1);
  ctx.fillRect(sx + jx2 + 1, sy + 14, T - jx2 - 2, 1);
  if(!exposedTop){
    ctx.fillRect(sx + 1, sy + 1, jx1 - 2, 1);
    ctx.fillRect(sx + jx1 + 1, sy + 1, T - jx1 - 2, 1);
  }
  ctx.globalAlpha = 1;

  // 3) Piedras incrustadas 3-tonos con contorno nítido (sin clearRect!)
  const nStones = tileRand(tx, ty, 7) > 0.35 ? 1 : 0;
  if(nStones){
    const sw = 6 + Math.floor(tileRand(tx, ty, 11) * 4);
    const sh = 4 + Math.floor(tileRand(tx, ty, 12) * 3);
    const px = sx + 3 + Math.floor(tileRand(tx, ty, 13) * (T - sw - 6));
    const py = sy + (exposedTop ? 12 : 6) + Math.floor(tileRand(tx, ty, 14) * Math.max(2, T - sh - (exposedTop ? 15 : 9)));
    // Sombra de engaste inferior-derecha
    ctx.fillStyle = '#141824';
    ctx.fillRect(px + 1, py + sh, sw - 2, 1);
    ctx.fillRect(px + sw, py + 1, 1, sh - 1);
    // Cuerpo de piedra biselado (sin esquinas huecas transparentes)
    ctx.fillStyle = P.stoneD;
    ctx.fillRect(px + 1, py, sw - 2, sh);
    ctx.fillRect(px, py + 1, sw, sh - 2);
    ctx.fillStyle = P.stone;
    ctx.fillRect(px + 1, py + 1, sw - 2, sh - 2);
    // Faceta superior-izquierda iluminada
    ctx.fillStyle = P.stoneL;
    ctx.fillRect(px + 1, py + 1, Math.max(2, sw - 3), 1);
    ctx.fillRect(px + 1, py + 1, 1, Math.max(1, sh - 3));
  }

  // Identidad arquitectónica y de materiales por región (5 biomas diferenciados)
  if(world === 1 && !exposedTop && tileRand(tx, ty, 88) > 0.72){
    // W1 Andén Cero: placas remachadas de latón de estación
    ctx.fillStyle = '#141824'; ctx.fillRect(sx + 4, sy + 16, 3, 3);
    ctx.fillStyle = P.trim || '#e6c273'; ctx.fillRect(sx + 5, sy + 17, 1, 1);
  } else if(world === 2 && !exposedTop && tileRand(tx, ty, 85) > 0.68){
    // W2 Estación Marea: filtraciones aguamarina y pernos de tubería
    ctx.fillStyle = '#7ec4cf'; ctx.globalAlpha = 0.45;
    ctx.fillRect(sx + 7, sy + 12, 1, 7); ctx.fillRect(sx + 8, sy + 16, 1, 4);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#141824'; ctx.fillRect(sx + 19, sy + 16, 3, 3);
    ctx.fillStyle = '#a8d8e0'; ctx.fillRect(sx + 20, sy + 17, 1, 1);
  } else if(world === 3 && !exposedTop && tileRand(tx, ty, 86) > 0.68){
    // W3 Archivos / Espejos: veta conductiva lavanda-plata con destello vertical
    ctx.fillStyle = '#b8a6d6'; ctx.globalAlpha = 0.50;
    ctx.fillRect(sx + 5, sy + 15, 7, 1); ctx.fillRect(sx + 12, sy + 15, 1, 5);
    ctx.fillStyle = '#ece6f8'; ctx.fillRect(sx + 6, sy + 15, 2, 1);
    ctx.globalAlpha = 1;
  } else if(world === 4 && !exposedTop && tileRand(tx, ty, 87) > 0.70){
    // W4 Alturas / Jardines: moldura cálida de terraza soleada
    ctx.fillStyle = '#e8dc8e'; ctx.globalAlpha = 0.42;
    ctx.fillRect(sx + 3, sy + 15, 9, 1);
    ctx.fillStyle = '#7a8f5c'; ctx.fillRect(sx + 16, sy + 14, 3, 2);
    ctx.globalAlpha = 1;
  } else if(world === 5 && tileRand(tx, ty, 89) > 0.66){
    // W5 Raíces del Prisma: vetas kintsugi doradas y micro-cristales prismáticos
    ctx.fillStyle = '#e6c273'; ctx.globalAlpha = 0.72;
    ctx.fillRect(sx + 6, sy + 17, 5, 1); ctx.fillRect(sx + 10, sy + 18, 3, 1);
    const pCols = ['#d96b52','#70b8c4','#9e84d6','#e6c268'];
    ctx.fillStyle = pCols[(tx + ty) & 3];
    ctx.fillRect(sx + 18, sy + 16, 2, 2);
    ctx.globalAlpha = 1;
  }

  // 4) Césped / musgo en capas (solo si la cara superior está expuesta)
  if(exposedTop){
    const gh = 7;
    // Oclusión oscura justo debajo del césped sobre la piedra
    ctx.fillStyle = '#141824';
    ctx.fillRect(sx, sy + gh, T, 2);
    // Base del césped
    ctx.fillStyle = P.grassD;
    ctx.fillRect(sx, sy + 1, T, gh - 1);
    ctx.fillStyle = P.grass;
    ctx.fillRect(sx, sy + 1, T, gh - 3);
    // Bisel superior iluminado (luz cenital)
    ctx.fillStyle = P.grassL;
    ctx.fillRect(sx, sy + 1, T, 2);
    // Contorno superior #141824
    ctx.fillStyle = '#141824';
    ctx.fillRect(sx, sy, T, 1);
    // Mechones colgantes irregulares sobre el borde de piedra
    for(let x = 1; x < T - 2; x += 4){
      const dip = 1 + Math.floor(tileRand(tx, ty, x + 99) * 3);
      ctx.fillStyle = '#141824';
      ctx.fillRect(sx + x, sy + gh, 3, dip + 1);
      ctx.fillStyle = (x % 8 === 1) ? P.grass : P.grassD;
      ctx.fillRect(sx + x, sy + gh - 1, 2, dip);
    }
    // Briznas nítidas sobresaliendo arriba
    for(let i = 0; i < 4; i++){
      const bx = 2 + Math.floor(tileRand(tx, ty, i + 300) * (T - 4));
      if(tileRand(tx, ty, i + 310) > 0.35){
        ctx.fillStyle = P.grassL;
        ctx.fillRect(sx + bx, sy - 2, 1, 2);
      }
    }
  }

  // 5) Bordes laterales e inferior expuestos con contorno #141824 y bisel 2D-Voxel
  if(exposedLeft){
    ctx.fillStyle = '#141824';
    ctx.fillRect(sx, sy, 1, T);
    ctx.fillStyle = P.dirtL;
    ctx.globalAlpha = 0.6;
    ctx.fillRect(sx + 1, sy + (exposedTop ? 8 : 1), 1, T - (exposedTop ? 9 : 2));
    ctx.globalAlpha = 1;
  }
  if(exposedRight){
    ctx.fillStyle = '#141824';
    ctx.fillRect(sx + T - 1, sy, 1, T);
    ctx.fillStyle = P.dirtD;
    ctx.fillRect(sx + T - 2, sy + (exposedTop ? 8 : 1), 1, T - (exposedTop ? 9 : 2));
  }
  if(exposedBot){
    ctx.fillStyle = '#141824';
    ctx.fillRect(sx, sy + T - 1, T, 1);
    ctx.fillStyle = P.dirtD;
    ctx.fillRect(sx + 1, sy + T - 3, T - 2, 2);
  }
}

// ============================================================
// 3) DECORACIONES INTERACTIVAS del suelo
// Se colocan sobre tiles de césped expuesto (determinista). La hierba
// se INCLINA cuando el jugador pasa cerca y suelta hojitas al correr.
// ============================================================
function drawGroundDecor(){
  const P = tilePal();
  const data = Game.currentLevel.data;
  const startX = Math.floor(Game.camera.x/CFG.TILE) - 1;
  const endX   = Math.ceil((Game.camera.x+CFG.VIEW_W)/CFG.TILE) + 1;
  const startY = Math.floor(Game.camera.y/CFG.TILE);
  const endY   = Math.ceil((Game.camera.y+CFG.VIEW_H)/CFG.TILE);
  for(let ty=Math.max(0,startY); ty<=Math.min(data.length-1,endY); ty++){
    for(let tx=Math.max(0,startX); tx<=Math.min(data[0].length-1,endX); tx++){
      if(data[ty][tx] !== '#') continue;
      if(tileAt(tx, ty-1) === '#' || tileAt(tx, ty-1) === 'B') continue;  // solo césped expuesto
      const r = tileRand(tx, ty, 999);
      if(r < 0.72) continue;                       // decoración escasa: el suelo respira
      const sx = tx*CFG.TILE - Game.camera.x;
      const sy = ty*CFG.TILE - Game.camera.y;
      const kind = Math.floor(r*100) % 4;          // 0-1 hierba, 2 flor, 3 hongo
      // inclinación según cercanía del jugador (efecto "me aparto")
      const px = Player.x + Player.w/2;
      const cx = tx*CFG.TILE + CFG.TILE/2;
      const near = Math.abs(px - cx) < 26 && Math.abs(Player.y+Player.h - ty*CFG.TILE) < 20;
      const bend = near ? Math.sign(cx - px) * 3 : Math.sin(Game.time*0.03 + tx)*1;
      const moving = near && Math.abs(Player.vx) > 3;
      // v9.0 — OBJETOS DE ESTACIÓN sobre el suelo (WORLD_DATA): barriles,
      // cajas, bancos, señales, máquinas, plantas y engranajes por emoción.
      // Colocación determinista con tileRand; se dibujan a 1.4x (más grandes).
      const rp = tileRand(tx, ty, 4242);
      if(rp < 0.10){
        drawStationProp(tx, ty, sx, sy);
        continue;                                  // el prop sustituye a la hierba
      }
      if(rp < 0.115){                              // punto de interés muy ocasional
        drawStationNamed('vending', sx, sy, tx);
        continue;
      }
      if(kind <= 1){
        drawTuft(sx + 6, sy - 6, bend, moving, P);
      } else if(kind === 2){
        drawFlower(sx + 8, sy - 7, bend, P, (tx+ty)%2===0);
      } else {
        drawMushroom(sx + 9, sy - 6, P);
      }
    }
  }
}

// Dibuja un objeto de ESTACIÓN elegido para el tile (tx,ty) según la emoción
// del nivel (v9: props de WORLD_DATA en lugar de Zroth).
function drawStationProp(tx, ty, sx, sy){
  const world = Game.currentLevel?.world || 1;
  const list = WORLD_PROP_SETS[world] || LEVEL_PROPS[Game.currentLevel.emotion] || LEVEL_PROPS.neutral;
  const pick = tileRand(tx, ty, 777);
  const name = list[Math.floor(pick * list.length) % list.length];
  drawStationNamed(name, sx, sy, tx);
}

// Utilería pequeña elegida entre sprites ya existentes. El lenguaje de
// formas cambia por zona sin incorporar recursos con otro estilo.
const WORLD_PROP_SETS = {
  1:['barrel','sign','gear0','crate'],
  2:['plant_calma','bench','plant_alegria','crate'],
  3:['gear2','poster','sign','crate'],
  4:['plant_alegria','bench','plant_calma','sign'],
  5:['plant_miedo','poster','gear2','barrel']
};

// Dibuja UN prop de estación concreto (por nombre) anclado a la superficie
// del tile. sx,sy = esquina sup-izq del tile; el objeto se apoya encima.
function drawStationNamed(name, sx, sy, tx){
  const D = typeof WORLD_DATA !== 'undefined' ? WORLD_DATA[name] : null;
  if(!D){
    drawTuft(sx + 6, sy - 6, 0, false, tilePal());   // fallback: hierba
    return;
  }
  const cx = sx + CFG.TILE/2;
  const bottomY = sy;                                // apoyado sobre el tile
  const scale = 1.4;                                 // v9: objetos más grandes
  const sway = (name.indexOf('plant') === 0)
    ? Math.sin(Game.time*0.04 + tx*1.7) * 1.5 : 0;
  // los engranajes giran (animación de 4 frames)
  let fi = 0;
  if(name.indexOf('gear') === 0) fi = Math.floor(Game.time*0.05) % D.frames.length;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if(sway) ctx.translate(sway, 0);
  SpriteEngine.drawWorldAnchored(ctx, name, fi, cx, bottomY, null, null, scale);
  ctx.restore();
}
// (sin helpers extra — se usa CFG.TILE directamente)

// Mata de hierba: 3 briznas que se doblan con `bend`
function drawTuft(x, y, bend, moving, P){
  ctx.fillStyle = P.grassD;
  ctx.fillRect(x+1, y+4, 4, 2);
  ctx.fillStyle = P.grass;
  ctx.fillRect(x+1+bend*0.4, y, 1, 5);
  ctx.fillRect(x+3+bend*0.7, y-1, 1, 6);
  ctx.fillRect(x+5+bend, y+1, 1, 4);
  ctx.fillStyle = P.grassL;
  ctx.fillRect(x+3+bend*0.7, y-1, 1, 2);
  // hojitas que saltan cuando el jugador corre encima
  if(moving && Game.time % 9 === 0){
    spawnParticle(x+Game.camera.x+2, y+Game.camera.y+6, P.grassL, {spread:0.9, life:16, size:1, gravity:0.12, upward:0.7});
  }
}

// Flor pequeña (pétalos claros, centro dorado) que se mece
function drawFlower(x, y, bend, P, variant){
  const petal = variant ? lerpColor(P.flower || '#bd8b83', '#d4c4a2', 0.38) : (P.flower || '#bd8b83');
  const stemX = x+2+bend*0.5;
  ctx.fillStyle = P.grassD;
  ctx.fillRect(stemX, y+2, 1, 5);
  ctx.fillStyle = petal;
  ctx.fillRect(stemX-1, y-1, 3, 1);
  ctx.fillRect(stemX-1, y+1, 3, 1);
  ctx.fillRect(stemX-2, y, 1, 1);
  ctx.fillRect(stemX+2, y, 1, 1);
  ctx.fillStyle = '#c2a66a';
  ctx.fillRect(stemX, y, 1, 1);
}

// Hongo pixel con sombrerito (decoración cálida)
function drawMushroom(x, y, P){
  ctx.fillStyle = P.dirtD;
  ctx.fillRect(x+1, y+3, 3, 3);
  ctx.fillStyle = '#d1c4a8';
  ctx.fillRect(x+2, y+3, 2, 3);
  ctx.fillStyle = P.mushroom || '#a4614e';
  ctx.fillRect(x, y, 5, 3);
  ctx.fillRect(x+1, y-1, 3, 1);
  ctx.fillStyle = P.stoneL || '#b18a8e';
  ctx.fillRect(x+1, y, 1, 1);
  ctx.fillRect(x+3, y+1, 1, 1);
}

// ============================================================
// 4) FAROLAS DEL ANDÉN — guía ambiental y consejos esenciales
// • Farolas con texto: SOLO primera aparición de una mecánica
//   (sin repeticiones ni códigos internos de mapa).
// • Farolas ambientales silenciosas: orientan ruta principal,
//   salida y desvíos opcionales sin paneles ni texto.
// ============================================================

// Guías textuales estrictamente esenciales (primera aparición por mecánica)
const GUIDES = {
  L1: [
    { tx:6,  title:'PRIMEROS PASOS', lines:['Muévete con A / D · Salta con ESPACIO','Mantén S para agacharte'] },
    { tx:28, title:'FRAGMENTOS', lines:['Reúne los fragmentos dorados','para abrir la puerta del andén.'] },
    { tx:41, title:'DASH DE IRA', lines:['Pulsa 1 (IRA) y SHIFT para embestir','y quebrar las barreras agrietadas.'] },
  ],
  L2: [
    { tx:18, title:'RESORTES Y ECOS', lines:['Los resortes recargan tu impulso.','El dash de IRA dispersa a los ecos.'] },
  ],
  L4: [
    { tx:44, title:'VÁLVULAS DE VAPOR', lines:['Enciende la válvula con dash de IRA','y cambia a CALMA (2) para subir en el vapor.'] },
  ],
  L6: [
    { tx:11, title:'EL GUARDIÁN', lines:['Esquiva su embestida y aprovecha','su pausa para contraatacar con IRA.'] },
  ],
  L7: [
    { tx:20, title:'PLATAFORMAS DE MIEDO', lines:['Activa MIEDO (3) para revelar','los pasos ocultos en la penumbra.'] },
  ],
  L10: [
    { tx:12, title:'BRISA DE ALEGRÍA', lines:['Activa ALEGRÍA (4) para dar doble salto','y elevarte sobre las corrientes de viento.'] },
  ],
  L13: [
    { tx:56, title:'PUENTES DE CRISTAL', lines:['El cristal cede al pisarlo: cruza sin detenerte.','Busca el interruptor para abrir la compuerta.'] },
  ],
};

// Busca suelo sólido libre cerca de una columna tx
function _findLanternGround(data, tx, preferHigh = false) {
  const cols = data[0].length;
  for (let attempt = 0; attempt < 12; attempt++) {
    const offset = attempt % 2 === 0 ? attempt / 2 : -(attempt + 1) / 2;
    const cx = Math.round(Math.min(cols - 3, Math.max(2, tx + offset)));
    if (preferHigh) {
      for (let y = 3; y < data.length - 1; y++) {
        if (data[y][cx] === '#' && data[y - 1][cx] === '.' && data[y - 2]?.[cx] === '.') return { tx: cx, ty: y };
      }
    } else {
      for (let y = data.length - 2; y >= 3; y--) {
        if (data[y][cx] === '#' && data[y - 1][cx] === '.' && data[y - 2]?.[cx] === '.') return { tx: cx, ty: y };
      }
    }
  }
  return null;
}

// Activa farolas esenciales con texto + farolas ambientales de orientación (sin texto)
function initGuides(){
  Game.guides = [];
  const data = Game.currentLevel.data;
  const key = Game.levelKey || '';
  const list = GUIDES[key] || [];
  const placedTx = [];
  const isFarEnough = (tx, minGap = 14) => placedTx.every(p => Math.abs(p - tx) >= minGap);

  // 1) Farolas con consejo esencial (primera aparición)
  for(const g of list){
    const pos = _findLanternGround(data, g.tx, true);
    if(!pos) continue;
    placedTx.push(pos.tx);
    Game.guides.push({
      tx: pos.tx, ty: pos.ty,
      x: pos.tx * CFG.TILE + CFG.TILE / 2,
      y: pos.ty * CFG.TILE,
      def: g,
      kind: 'tutorial',
      read: false,
      lit: 0,
    });
  }

  // 2) Farolas ambientales silenciosas (SOLO niveles de campaña L1..L24; secretos S1..S6 quedan en penumbra misteriosa)
  if (!key.startsWith('L')) return;
  const cols = data[0].length;
  let exitTx = -1, spawnTx = 4;
  const branchCandidates = [];

  for (let y = 1; y < data.length - 1; y++) {
    for (let x = 2; x < cols - 2; x++) {
      const ch = data[y][x];
      if (ch === 'D') exitTx = x;
      else if (ch === 'P') spawnTx = x;
      else if (ch === 'C' && isFarEnough(x, 16)) {
        const pos = _findLanternGround(data, x - 2, false);
        if (pos && isFarEnough(pos.tx, 14)) {
          placedTx.push(pos.tx);
          Game.guides.push({
            tx: pos.tx, ty: pos.ty,
            x: pos.tx * CFG.TILE + CFG.TILE / 2,
            y: pos.ty * CFG.TILE,
            def: null, kind: 'checkpoint', lit: 0,
          });
        }
      } else if (ch === 'R' && y < data.length * 0.55) {
        branchCandidates.push(x);
      }
    }
  }

  // Farola de orientación inicial sutil (si no hay tutorial cerca del inicio)
  if (isFarEnough(spawnTx + 8, 12)) {
    const startPos = _findLanternGround(data, spawnTx + 8, true);
    if (startPos && isFarEnough(startPos.tx, 12)) {
      placedTx.push(startPos.tx);
      Game.guides.push({
        tx: startPos.tx, ty: startPos.ty,
        x: startPos.tx * CFG.TILE + CFG.TILE / 2,
        y: startPos.ty * CFG.TILE,
        def: null, kind: 'route', lit: 0,
      });
    }
  }

  // Hitos discretos de ruta principal (máximo 2 por nivel largo, sin formar hilera repetitiva)
  if (cols >= 70) {
    const spots = [Math.round(cols * 0.36), Math.round(cols * 0.68)];
    for (const stx of spots) {
      if (!isFarEnough(stx, 18)) continue;
      const pos = _findLanternGround(data, stx, true);
      if (pos && isFarEnough(pos.tx, 16)) {
        placedTx.push(pos.tx);
        Game.guides.push({
          tx: pos.tx, ty: pos.ty,
          x: pos.tx * CFG.TILE + CFG.TILE / 2,
          y: pos.ty * CFG.TILE,
          def: null, kind: 'route', lit: 0,
        });
      }
    }
  }

  // Farola de desvío opcional (tono frío tenue, máximo 1 por nivel si existe ruta elevada)
  if (branchCandidates.length > 0) {
    const btx = branchCandidates[0];
    if (isFarEnough(btx - 4, 14)) {
      const pos = _findLanternGround(data, btx - 4, true);
      if (pos && isFarEnough(pos.tx, 14)) {
        placedTx.push(pos.tx);
        Game.guides.push({
          tx: pos.tx, ty: pos.ty,
          x: pos.tx * CFG.TILE + CFG.TILE / 2,
          y: pos.ty * CFG.TILE,
          def: null, kind: 'branch', lit: 0,
        });
      }
    }
  }

  // Farola cálida de llegada junto a la puerta de salida (guía visual sin texto)
  if (exitTx > 4 && isFarEnough(exitTx - 3, 10)) {
    const exitPos = _findLanternGround(data, exitTx - 3, true);
    if (exitPos) {
      placedTx.push(exitPos.tx);
      Game.guides.push({
        tx: exitPos.tx, ty: exitPos.ty,
        x: exitPos.tx * CFG.TILE + CFG.TILE / 2,
        y: exitPos.ty * CFG.TILE,
        def: null, kind: 'exit', lit: 0,
      });
    }
  }
}

// Mapa de píxeles del farol (cada char = 1 px; escala 2 => 32x44 en pantalla)
// I=metal oscuro i=metal claro G=vidrio g=vidrio brillante F=llama A=oro
const LANTERN_MAP = [
  '.......AA.......',
  '......AIiA......',
  '.......II.......',
  '....IIIIIIII....',
  '...IAAAAAAAAI...',
  '..IIGGGGGGGGII..',
  '..IGgGFFFFGgGI..',
  '..IGGFFffFFGGI..',
  '..IGGFFffFFGGI..',
  '..IGgGFFFFGgGI..',
  '..IIGGGGGGGGII..',
  '...IAAAAAAAAI...',
  '....IIIIIIII....',
  '......IiiI......',
  '.......II.......',
  '.......II.......',
  '.......II.......',
  '.......II.......',
  '.......II.......',
  '......IIII......',
  '....IIIIIIII....',
  '...IIIIIIIIII...',
];
const LANTERN_COLORS = { I:'#2a2a36', i:'#55556a', G:'#c46a2a', g:'#ffb86b', F:'#ffe8b0', f:'#ffffff', A:'#f4c842' };
const LANTERN_BRANCH_COLORS = { I:'#242b36', i:'#4d5c6e', G:'#4a7e94', g:'#88c9d4', F:'#d6f4f7', f:'#ffffff', A:'#86aeb8' };

// Dibuja farolas ambientales y de consejo con lenguaje visual diferenciado por rol
function drawGuides(){
  for(const g of Game.guides){
    const isBranch = g.kind === 'branch';
    const isExit = g.kind === 'exit';
    const sx = Math.round(g.x - Game.camera.x - 16);
    if (sx < -48 || sx > CFG.VIEW_W + 48) continue;
    const sy = Math.round(g.y - 44 - Game.camera.y);
    g.sx = sx; g.sy = sy;

    // Halo de luz sutil y liviano (respeta reduceFx y no genera parpadeo molesto)
    if(!Game.settings.reduceFx){
      const pulse = (isBranch ? 0.08 : (isExit ? 0.14 : 0.11)) + Math.sin(Game.time * 0.045 + g.tx) * 0.025;
      const cx = sx + 16, cy = sy + 14;
      ctx.fillStyle = isBranch ? '#88c9d4' : '#dfbf7b';
      ctx.globalAlpha = pulse * 0.45;
      ctx.beginPath(); ctx.arc(cx, cy, isExit ? 38 : (isBranch ? 26 : 32), 0, Math.PI*2); ctx.fill();
      ctx.globalAlpha = pulse * 0.78;
      ctx.beginPath(); ctx.arc(cx, cy, isExit ? 20 : 15, 0, Math.PI*2); ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Farol pixel-art a escala entera 2x (apoyado firme en el suelo, sin flotar)
    const S = 2;
    const pal = isBranch ? LANTERN_BRANCH_COLORS : LANTERN_COLORS;
    for(let y=0;y<LANTERN_MAP.length;y++){
      const row = LANTERN_MAP[y];
      for(let x=0;x<row.length;x++){
        const c = pal[row[x]];
        if(!c) continue;
        let col = c;
        if(row[x]==='F' && (Game.time + x*3 + y) % 22 < 5) col = isBranch ? '#eefcff' : '#fff8e0';
        ctx.fillStyle = col;
        ctx.fillRect(sx + x*S, sy + y*S, S, S);
      }
    }

    // Indicador discreto de rombo cálido SOLO en farolas con consejo aún no leído
    if (g.def && !g.read) {
      const by = Math.round(sy - 10 + Math.sin(Game.time * 0.07 + g.tx) * 1.5);
      ctx.fillStyle = '#141824';
      ctx.fillRect(sx + 13, by, 6, 6);
      ctx.fillStyle = '#f4c842';
      ctx.fillRect(sx + 15, by + 1, 2, 4);
      ctx.fillRect(sx + 14, by + 2, 4, 2);
    }
  }
}

// Panel compacto y legible SOLO para farolas con consejo esencial
function drawGuidePanels(){
  if(Game.state !== 'playing' || !Game.guides.length) return;
  const px = Player.x + Player.w/2, py = Player.y + Player.h/2;
  let best = null, bestD = 1e9;
  for(const g of Game.guides){
    if(!g.def) continue;
    const d = Math.hypot(g.x - px, g.y - py);
    if(d < 72 && d < bestD){ bestD = d; best = g; }
  }
  if(!best) return;
  best.read = true;
  const def = best.def;
  ctx.font = 'bold 9px Silkscreen';
  let tw = Math.max(ctx.measureText(def.title).width, 150);
  for(const ln of def.lines) tw = Math.max(tw, ctx.measureText(ln).width);
  const w = Math.min(296, tw + 24);
  const lineH = 13;
  const h = 26 + def.lines.length*lineH + 8;
  let bx = best.sx + 16 - w/2;
  bx = Math.max(8, Math.min(CFG.VIEW_W - w - 8, bx));
  let by = best.sy - h - 14;
  if(by < 44) by = Math.min(best.sy + 54, CFG.VIEW_H - h - 8);
  ctx.fillStyle = 'rgba(13,20,25,0.92)';
  ctx.fillRect(bx, by, w, h);
  ctx.strokeStyle = '#dfbf7b';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(bx, by, w, h);
  ctx.fillStyle = 'rgba(13,20,25,0.92)';
  ctx.beginPath();
  const cxp = Math.max(bx+12, Math.min(bx+w-12, best.sx+16));
  ctx.moveTo(cxp-5, by+h); ctx.lineTo(cxp+5, by+h); ctx.lineTo(cxp, by+h+6);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#dfbf7b';
  ctx.beginPath(); ctx.moveTo(cxp-5, by+h); ctx.lineTo(cxp, by+h+6); ctx.lineTo(cxp+5, by+h); ctx.stroke();
  ctx.fillStyle = '#dfbf7b';
  ctx.textAlign = 'left';
  ctx.font = 'bold 9px Silkscreen';
  ctx.fillText(def.title, bx+12, by+16);
  ctx.font = '8.5px Silkscreen';
  ctx.fillStyle = '#efe6d2';
  def.lines.forEach((ln, i) => {
    ctx.fillText(ln, bx+12, by+30 + i*lineH);
  });
}

// ============================================================
// 5) TREN INDEPENDIENTE (espacio-mundo)
// El tren ya NO está ligado a la pantalla: avanza a velocidad
// CONSTANTE por el nivel aunque el jugador se mueva, pare o corra.
// Se dibuja DETRÁS de los tiles: se ve pasar por huecos y abismos.
// ============================================================
const TRAIN = {
  speed: 2.8,          // px por frame — constante SIEMPRE ( pedido del diseño )
  carW: 108, carH: 38, // tamaño de cada vagón (v9: 38% más grande)
  cars: 3,             // vagones (incluida la locomotora)
};

// Inicializa el tren al cargar un nivel (posición bajo el suelo principal)
function initTrain(){
  const data = Game.currentLevel.data;
  // fila de suelo principal = la fila con más '#'
  let bestRow = data.length-2, bestCount = 0;
  for(let y=0;y<data.length;y++){
    let c = 0;
    for(let x=0;x<data[y].length;x++) if(data[y][x]==='#') c++;
    if(c > bestCount){ bestCount = c; bestRow = y; }
  }
  Game.train = {
    x: -TRAIN.cars*(TRAIN.carW+14) - 200,
    y: bestRow*CFG.TILE - 2,       // rieles justo bajo la superficie principal
    dir: 1,
  };
}

// Avance del tren (llamado desde update() — NUNCA depende de la cámara)
function updateTrain(){
  if(!Game.train) return;
  const t = Game.train;
  const levelW = Game.currentLevel.data[0].length * CFG.TILE;
  t.x += TRAIN.speed * t.dir;
  // al salir del nivel, reaparece por el otro extremo (loop infinito)
  const totalLen = TRAIN.cars*(TRAIN.carW+14) + 160;
  if(t.dir > 0 && t.x > levelW + 120) t.x = -totalLen;
  if(t.dir < 0 && t.x < -totalLen) t.x = levelW + 120;
  // humo de la locomotora (coordenadas de MUNDO -> funcionan con cámara)
  if(Game.time % 7 === 0 && Game.state === 'playing'){
    const locoX = t.dir > 0 ? t.x + TRAIN.cars*(TRAIN.carW+14) - TRAIN.carW/2 : t.x + TRAIN.carW/2;
    spawnParticle(locoX, t.y - TRAIN.carH + 2, 'rgba(220,220,235,0.7)', {spread:0.5, life:34, size:3, gravity:-0.03, upward:0.5});
  }
}

// Dibujo del tren (detrás de los tiles) + rieles
function drawTrain(){
  const t = Game.train;
  if(!t) return;
  const x0 = t.x - Game.camera.x;
  const y0 = t.y - Game.camera.y;
  const carGap = 14;
  // --- rieles (línea fija en el mundo) ---
  const railY = y0 + 2;
  ctx.fillStyle = 'rgba(10,10,18,0.55)';
  ctx.fillRect(0, railY, CFG.VIEW_W, 3);
  for(let x = -((Game.camera.x) % 16); x < CFG.VIEW_W; x += 16){
    ctx.fillRect(x, railY+3, 6, 2);   // traviesas
  }
  // --- vagones (de atrás hacia adelante; la locomotora delante según dir) ---
  for(let i=0;i<TRAIN.cars;i++){
    const order = t.dir > 0 ? TRAIN.cars-1-i : i;   // locomotora = índice 0
    const cx = x0 + order*(TRAIN.carW+carGap);
    const isLoco = order === 0;
    if(cx > CFG.VIEW_W+20 || cx + TRAIN.carW < -20) continue;  // fuera de vista
    drawTrainCar(cx, y0 - TRAIN.carH, isLoco, order*1.7);
  }
}

// Un vagón en pixel-art (chasis + ventanas encendidas + ruedas)
function drawTrainCar(x, y, isLoco, seed){
  const W = TRAIN.carW, H = TRAIN.carH;
  // sombra bajo el vagón
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x+3, y+H, W-6, 3);
  // chasis
  ctx.fillStyle = '#1c1a24';
  ctx.fillRect(x, y+2, W, H-4);
  ctx.fillStyle = '#37324a';
  ctx.fillRect(x+2, y+4, W-4, H-10);
  // franja de ventanas encendidas
  ctx.fillStyle = '#ffc890';
  for(let wx=x+8; wx<x+W-12; wx+=14){
    ctx.globalAlpha = 0.75 + Math.sin(Game.time*0.1 + wx*0.05 + seed)*0.15;
    ctx.fillRect(wx, y+8, 8, 7);
  }
  ctx.globalAlpha = 1;
  // remaches / detalles
  ctx.fillStyle = '#211d30';
  for(let wx=x+5; wx<x+W-4; wx+=12) ctx.fillRect(wx, y+H-9, 2, 2);
  if(isLoco){
    // frente del locomotor + chimenea + luz
    ctx.fillStyle = '#1c1a24';
    ctx.fillRect(x + (Game.train.dir>0 ? W-6 : -4), y+4, 10, H-10);
    ctx.fillRect(x + (Game.train.dir>0 ? W-18 : 8), y-8, 6, 12);  // chimenea
    ctx.fillStyle = '#ffd8a0';
    ctx.globalAlpha = 0.85;
    ctx.fillRect(x + (Game.train.dir>0 ? W+2 : -8), y+H-14, 5, 4); // faro
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.arc(x + (Game.train.dir>0 ? W+4 : -6), y+H-12, 14, 0, Math.PI*2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  // ruedas (giran: offset animado determinista)
  ctx.fillStyle = '#0c0a12';
  const spin = Math.floor(Game.time*0.4) % 4;
  for(let wx=x+10; wx<x+W-8; wx+=22){
    ctx.fillRect(wx, y+H-4, 8, 5);
    ctx.fillStyle = '#3a3548';
    ctx.fillRect(wx + 1 + spin, y+H-2, 2, 1);
    ctx.fillStyle = '#0c0a12';
  }
}
