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
  1:{ skyTop:'#1b1719', skyBot:'#211d1c', parallaxFar:'#302326', parallaxMid:'#28201f' }, // barrio y andenes
  2:{ skyTop:'#142228', skyBot:'#17272c', parallaxFar:'#20343a', parallaxMid:'#1b2d32' }, // agua y cavernas
  3:{ skyTop:'#191b26', skyBot:'#1b2029', parallaxFar:'#292a37', parallaxMid:'#222631' }, // ecos y archivos
  4:{ skyTop:'#24231f', skyBot:'#28271f', parallaxFar:'#35342a', parallaxMid:'#2b2c25' }, // altura y viento
  5:{ skyTop:'#191d29', skyBot:'#1c222d', parallaxFar:'#28303c', parallaxMid:'#222a34' }  // rutas secretas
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
  1:{ dirt:'#5c4640',dirtD:'#382d2a',dirtL:'#785f55',stone:'#928274',stoneL:'#b2a08a',stoneD:'#5c4a46',grass:'#74805c',grassD:'#4a5a44',grassL:'#9aa078',flower:'#bc8880',mushroom:'#a25f4c' },
  2:{ dirt:'#465a5c',dirtD:'#2c3a3f',dirtL:'#627276',stone:'#809294',stoneL:'#a2afa9',stoneD:'#52686c',grass:'#648074',grassD:'#445e58',grassL:'#8ea290',flower:'#b49e90',mushroom:'#8c6b56' },
  3:{ dirt:'#504858',dirtD:'#342f3c',dirtL:'#6a6072',stone:'#867f8d',stoneL:'#a8a0a8',stoneD:'#5c5464',grass:'#667a70',grassD:'#465a56',grassL:'#90a08a',flower:'#b08c98',mushroom:'#906456' },
  4:{ dirt:'#605246',dirtD:'#3e352e',dirtL:'#766654',stone:'#988870',stoneL:'#b6a284',stoneD:'#685c4e',grass:'#768260',grassD:'#52624a',grassL:'#9ea078',flower:'#be987e',mushroom:'#9e6a4c' },
  5:{ dirt:'#464a58',dirtD:'#2e323c',dirtL:'#606674',stone:'#848a94',stoneL:'#a6a8ac',stoneD:'#565c68',grass:'#647a74',grassD:'#425a58',grassL:'#8ca096',flower:'#a48a98',mushroom:'#866658' }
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
// 2) SUELO — bloque de tierra estilo pixel-art (tile 28x28) v13.29
// Estructura: tierra con motas + piedras redondeadas incrustadas (3 tonos),
// césped arriba si está expuesto (6 briznas, borde coherente),
// bordes laterales/inferior con líneas de luz interior para transición suave.
// ============================================================
function drawGroundTile(sx, sy, tx, ty, P){
  const T = CFG.TILE;
  // --- cuerpo de tierra ---
  ctx.fillStyle = P.dirt;
  ctx.fillRect(sx, sy, T, T);
  // motas oscuras/claras (2x2 px, deterministas, muy sutiles)
  for(let i=0;i<4;i++){
    const rx = Math.floor(tileRand(tx,ty,i)* (T-4));
    const ry = Math.floor(tileRand(tx,ty,i+50)* (T-4));
    ctx.fillStyle = (i%2===0) ? P.dirtD : P.dirtL;
    ctx.globalAlpha = 0.3;
    ctx.fillRect(sx+rx, sy+ry, 2, 2);
  }
  ctx.globalAlpha = 1;
  // --- juntas de roca (estilo "Tile Map 1": bloques con mortero oscuro) ---
  // Dos hileras de bloques por tile; la junta vertical se alterna como
  // en una pared de ladrillos. Sutil, para no ensuciar la lectura.
  ctx.globalAlpha = 0.34;
  ctx.fillStyle = P.dirtD;
  ctx.fillRect(sx, sy+9, T, 1);
  ctx.fillRect(sx, sy+19, T, 1);
  const jx1 = (tx%2===0) ? 7 : 20;             // junta vertical fila 1
  const jx2 = (tx%2===0) ? 20 : 7;             // junta vertical fila 2
  ctx.fillRect(sx+jx1, sy, 1, 9);
  ctx.fillRect(sx+jx2, sy+10, 1, 9);
  ctx.globalAlpha = 1;
  // --- piedras redondeadas incrustadas (0-2 por tile) v13.29: forma orgánica 3-tonos ---
  const nStones = Math.floor(tileRand(tx,ty,7)*3);   // 0, 1 o 2
  for(let i=0;i<nStones;i++){
    const sw = 5 + Math.floor(tileRand(tx,ty,i*3+1)*4);   // ancho 5-8
    const sh = 4 + Math.floor(tileRand(tx,ty,i*3+2)*3);   // alto 4-6
    const px = sx + 2 + Math.floor(tileRand(tx,ty,i*3+3)*(T-sw-4));
    const py = sy + 6 + Math.floor(tileRand(tx,ty,i*3+4)*(T-sh-10));
    // sombra proyectada (desplazada 1px)
    ctx.fillStyle = P.stoneD;
    ctx.fillRect(px+1, py+1, sw, sh);
    // cuerpo principal (rectángulo redondeado visual: esquinas recortadas 1px)
    ctx.fillStyle = P.stone;
    ctx.fillRect(px+1, py, sw-2, sh);       // centro
    ctx.fillRect(px, py+1, sw, sh-2);       // centro vertical
    // recorte esquinas (simula redondeo 1px)
    ctx.clearRect(px, py, 1, 1);
    ctx.clearRect(px+sw-1, py, 1, 1);
    ctx.clearRect(px, py+sh-1, 1, 1);
    ctx.clearRect(px+sw-1, py+sh-1, 1, 1);
    // brillo superior (luz cenital)
    ctx.fillStyle = P.stoneL;
    ctx.fillRect(px+1, py, Math.max(2,sw-4), 1);
    ctx.fillRect(px+1, py+1, 1, 1);
    // brillo lateral izquierdo (luz lateral)
    ctx.fillStyle = P.stoneL;
    ctx.globalAlpha = 0.6;
    ctx.fillRect(px, py+1, 1, sh-2);
    ctx.globalAlpha = 1;
  }
  // --- césped (solo si la cara superior está expuesta) v13.29: 6 briznas + borde coherente ---
  const above = tileAt(tx, ty-1);
  const exposedTop = !(above==='#' || above==='B');
  if(exposedTop){
    const gh = 8;
    ctx.fillStyle = P.grass;
    ctx.fillRect(sx, sy, T, gh);
    // franja oscura de transición tierra-césped (2px)
    ctx.fillStyle = P.grassD;
    ctx.fillRect(sx, sy+gh-2, T, 2);
    // muescas del borde inferior del césped (irregular, estilo pixel)
    for(let x=0;x<T;x+=4){
      const dip = Math.floor(tileRand(tx,ty,x+99)*3);
      ctx.fillStyle = P.grass;
      ctx.fillRect(sx+x, sy+gh-2, 2, dip);
    }
    // brillos del césped (briznas claras) — 6 en vez de 5, distribución más uniforme
    ctx.fillStyle = P.grassL;
    for(let i=0;i<6;i++){
      const bx = Math.floor(tileRand(tx,ty,i+200)* (T-2));
      const by = Math.floor(tileRand(tx,ty,i+250)* 3);
      ctx.fillRect(sx+bx, sy+by, 1, 2);
    }
    // briznas que sobresalen por encima del tile — 4 en vez de 3
    for(let i=0;i<4;i++){
      const bx = Math.floor(tileRand(tx,ty,i+300)* (T-2));
      if(tileRand(tx,ty,i+310) > 0.3){
        ctx.fillStyle = P.grassL;
        ctx.fillRect(sx+bx, sy-2, 1, 2);
      }
    }
    // línea de luz interior superior (1px) para separar visualmente del tile de arriba
    ctx.fillStyle = P.grassL;
    ctx.globalAlpha = 0.4;
    ctx.fillRect(sx, sy, T, 1);
    ctx.globalAlpha = 1;
  }
  // --- bordes laterales e inferior expuestos v13.29: transición suave con luz interior ---
  const leftT = tileAt(tx-1, ty), rightT = tileAt(tx+1, ty), below = tileAt(tx, ty+1);
  if(!(leftT==='#' || leftT==='B')){
    ctx.fillStyle = P.dirtD;
    ctx.fillRect(sx, sy, 2, T);
    // línea de luz interior (1px) a la derecha del borde oscuro
    ctx.fillStyle = P.dirtL;
    ctx.globalAlpha = 0.35;
    ctx.fillRect(sx+2, sy, 1, T);
    ctx.globalAlpha = 1;
  }
  if(!(rightT==='#' || rightT==='B')){
    ctx.fillStyle = P.dirtD;
    ctx.fillRect(sx+T-2, sy, 2, T);
    // línea de luz interior (1px) a la izquierda del borde oscuro
    ctx.fillStyle = P.dirtL;
    ctx.globalAlpha = 0.35;
    ctx.fillRect(sx+T-3, sy, 1, T);
    ctx.globalAlpha = 1;
  }
  if(!(below==='#' || below==='B')){
    ctx.fillStyle = P.dirtD;
    ctx.fillRect(sx, sy+T-3, T, 3);
    // raicillas colgando
    ctx.fillStyle = P.dirtD;
    for(let i=0;i<3;i++){
      const rx = 3+Math.floor(tileRand(tx,ty,i+400)*(T-8));
      ctx.fillRect(sx+rx, sy+T-3, 1, 2+Math.floor(tileRand(tx,ty,i+450)*2));
    }
    // línea de luz interior superior (1px) sobre el borde inferior
    ctx.fillStyle = P.dirtL;
    ctx.globalAlpha = 0.3;
    ctx.fillRect(sx, sy+T-3, T, 1);
    ctx.globalAlpha = 1;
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
// 4) FAROL DEL ANDÉN — objeto-guía
// Un farol grande y brillante que aparece en los puntos clave.
// Al acercarse, despliega un PANEL GRANDE con instrucciones
// (mucho más visible que el toast pequeño de antes).
// ============================================================

// Guías por nivel: tx = columna del mapa (el suelo se busca solo)
const GUIDES = {
  L1: [
    { tx:6,  title:'BIENVENIDA AL ANDÉN', lines:['Muévete con  A  /  D','Salta con  ESPACIO','Mantén  S  para agacharte'] },
    { tx:28, title:'FRAGMENTOS DE MEMORIA', lines:['Las ESTRELLAS doradas son fragmentos.','Recógelos TODOS para abrir la puerta.','Cada 10 desbloquean ropa nueva.'] },
    { tx:41, title:'DASH DE IRA', lines:['Pulsa  1  para sentir IRA','Lanza el dash con  SHIFT','Rompe las barreras agrietadas (BB)'] },
    { tx:60, title:'PUNTO DE CONTROL', lines:['Los faroles encendidos guardan','tu progreso. Si caes, vuelves aquí.'] },
    { tx:109,title:'LA PUERTA DE SALIDA', lines:['Se abre solo con todos los','fragmentos del nivel. ¡Suerte!'] },
  ],
  L2: [
    { tx:18, title:'RESORTES Y ECOS', lines:['Pisa los resortes (J) para impulsarte','y recargar el doble salto.', 'Solo el DASH de IRA destruye ecos.'] },
    { tx:42, title:'BARRERAS FRÁGILES', lines:['Pulsa SHIFT con IRA para romper (BB)','y abrir nuevos atajos en el recorrido.'] },
  ],
  L4: [
    { tx:44, title:'VÁLVULAS DE VAPOR', lines:['Calienta la válvula (V) con IRA + Dash','Cambia a CALMA (2) para flotar','y subir por la columna de vapor.'] },
  ],
  L6: [
    { tx:11, title:'EL GUARDIÁN', lines:['Espera su salto o embestida.','Cuando descanse tras el golpe,','ataca rápido con Dash de IRA.'] },
  ],
  L7: [
    { tx:20, title:'PLATAFORMAS OCULTAS', lines:['Pulsa  3  (MIEDO) para revelar','las plataformas fantasma (H).','Al cambiar de emoción aguantan 400 ms.'] },
  ],
  L8: [
    { tx:20, title:'TODAS LAS EMOCIONES', lines:['Combina IRA (1), CALMA (2),','MIEDO (3) y ALEGRÍA (4)', 'para dominar el pasillo inverso.'] },
  ],
  L10: [
    { tx:12, title:'DOBLE SALTO', lines:['Pulsa  4  (ALEGRÍA)','Y salta OTRA vez en el aire.','¡Cada emoción es un poder!'] },
    { tx:41, title:'CORRIENTES DE VIENTO', lines:['Con ALEGRÍA (4), el viento (^)','te sostiene y te impulsa alto.','Combínalo con el doble salto.'] },
  ],
  L13: [
    { tx:83, title:'BOTÓN Y COMPUERTA', lines:['Pisa el botón (O) para abrir','la compuerta (G). Queda abierta','para siempre y libera la salida.'] },
    { tx:56, title:'PUENTE DE CRISTAL', lines:['Los cristales (Y) se quiebran','al pisarlos. ¡NO te detengas!','Mantén el impulso y cruza.'] },
  ],
  L14: [
    { tx:22, title:'RESORTES AÉREOS', lines:['Los resortes (J) te lanzan alto.','Sostén dirección en el aire y usa','ALEGRÍA (4) sobre el viento (^).'] },
    { tx:56, title:'CRISTALES EN EL CIELO', lines:['Cruza rápido los puentes (Y)','antes de que se fracturen.'] },
  ],
  L15: [
    { tx:54, title:'CALDERA Y AGUA', lines:['Con CALMA (2) cruzas el agua (W).','Calienta V con IRA + Dash y vuelve','a CALMA para ascender en el vapor.'] },
  ],
  L17: [
    { tx:36, title:'CÁMARAS DE CONTROL', lines:['Calienta las válvulas (V) con IRA','y usa CALMA para alcanzar repisas.'] },
  ],
  L18: [
    { tx:20, title:'CAMINOS DE MIEDO', lines:['Activa MIEDO (3) cerca de las','plataformas H para cruzar el pasillo.'] },
  ],
  S1: [
    { tx:20, title:'HABITACIÓN 0', lines:['Activa MIEDO (3) para revelar','las plataformas ocultas (H).'] },
  ],
  S3: [
    { tx:83, title:'COMPUERTA NEGATIVA', lines:['Encuentra el botón (O) antes','de la compuerta (G) para abrir paso.'] },
  ],
};

// Activa las guías del nivel actual (llamado desde loadLevel)
function initGuides(){
  Game.guides = [];
  const list = GUIDES[Game.levelKey] || [];
  const data = Game.currentLevel.data;
  for(const g of list){
    // busca el suelo más alto con aire encima en esa columna (o cerca)
    let ty = -1, tx = g.tx;
    for(let attempt=0; attempt<14 && ty<0; attempt++){
      const offset = attempt%2===0 ? attempt/2 : -(attempt+1)/2;
      const cx = Math.round(Math.min(data[0].length-3, Math.max(2, tx + offset)));
      for(let y=3;y<data.length-1;y++){
        if(data[y][cx]==='#' && data[y-1][cx]==='.' && data[y-2]?.[cx]==='.'){ ty = y; tx = cx; break; }
      }
    }
    if(ty < 0) continue;
    Game.guides.push({ tx, ty, x: tx*CFG.TILE + CFG.TILE/2, y: (ty)*CFG.TILE, def: g, lit:0 });
  }
}

// Mapa de píxeles del farol (cada char = 1 px; escala 2 => 32x52 en pantalla)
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

// Dibuja cada farol con balanceo, brillo pulsante y cartel "!"
function drawGuides(){
  for(const g of Game.guides){
    const bob = Math.sin(Game.time*0.04 + g.tx)*2;
    const sx = g.x - Game.camera.x - 16;          // mapa 16 ancho, escala 2
    const sy = g.y - 44*1 + bob - Game.camera.y;  // apoyado en el suelo
    g.sx = sx; g.sy = sy;                          // guardado para el panel
    // aura pulsante cálida
    if(!Game.settings.reduceFx){
      const pulse = 0.16 + Math.sin(Game.time*0.08 + g.tx)*0.07;
      ctx.globalAlpha=pulse*0.68;
      ctx.fillStyle = '#d5aa69';
      ctx.fillRect(sx-40, sy-26, 96, 96);
      ctx.globalAlpha=1;
    }
    // mapa de píxeles a escala 2
    const S = 2;
    for(let y=0;y<LANTERN_MAP.length;y++){
      const row = LANTERN_MAP[y];
      for(let x=0;x<row.length;x++){
        const c = LANTERN_COLORS[row[x]];
        if(!c) continue;
        // la llama parpadea (alterna brillo)
        let col = c;
        if(row[x]==='F' && (Game.time + x*3 + y) % 14 < 5) col = '#fff8e0';
        ctx.fillStyle = col;
        ctx.fillRect(sx + x*S, sy + y*S, S, S);
      }
    }
    // cartel "!" flotante (llama la atención desde lejos)
    const by = sy - 14 + Math.sin(Game.time*0.09 + g.tx)*2;
    ctx.fillStyle = '#1a1018';
    ctx.fillRect(sx+13, by-1, 6, 12);
    ctx.fillStyle = '#f4c842';
    ctx.fillRect(sx+14, by, 4, 7);
    ctx.fillRect(sx+14, by+8, 4, 3);
  }
}

// Panel GRANDE de la guía más cercana (se dibuja en espacio de pantalla)
function drawGuidePanels(){
  if(Game.state !== 'playing' || !Game.guides.length) return;
  const px = Player.x + Player.w/2, py = Player.y + Player.h/2;
  let best = null, bestD = 1e9;
  for(const g of Game.guides){
    const d = Math.hypot(g.x - px, g.y - py);
    if(d < 110 && d < bestD){ bestD = d; best = g; }
  }
  if(!best) return;
  const def = best.def;
  ctx.font = 'bold 12px Silkscreen';
  let tw = Math.max(ctx.measureText(def.title).width, 200);
  for(const ln of def.lines) tw = Math.max(tw, ctx.measureText(ln).width);
  const w = Math.min(430, tw + 36);
  const lineH = 17;
  const h = 34 + def.lines.length*lineH + 10;
  // posición: centrada sobre el farol, sin salir de la pantalla
  let bx = best.sx + 16 - w/2;
  bx = Math.max(8, Math.min(CFG.VIEW_W - w - 8, bx));
  let by = best.sy - h - 16;
  if(by < 8) by = Math.min(best.sy + 70, CFG.VIEW_H - h - 8);
  // panel oscuro con borde cálido (más grande y legible que el toast)
  ctx.fillStyle = 'rgba(16,14,22,0.94)';
  ctx.fillRect(bx, by, w, h);
  ctx.strokeStyle = '#e89a5a';
  ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, w, h);
  ctx.strokeStyle = 'rgba(232,154,90,0.35)';
  ctx.strokeRect(bx+4, by+4, w-8, h-8);
  // pico señalando al farol
  ctx.fillStyle = 'rgba(16,14,22,0.94)';
  ctx.beginPath();
  const cxp = Math.max(bx+14, Math.min(bx+w-14, best.sx+16));
  ctx.moveTo(cxp-7, by+h); ctx.lineTo(cxp+7, by+h); ctx.lineTo(cxp, by+h+9);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#e89a5a';
  ctx.beginPath(); ctx.moveTo(cxp-7, by+h); ctx.lineTo(cxp, by+h+9); ctx.lineTo(cxp+7, by+h); ctx.stroke();
  // título
  ctx.fillStyle = '#f4c842';
  ctx.textAlign = 'left';
  ctx.font = 'bold 13px Silkscreen';
  ctx.fillText(def.title, bx+16, by+22);
  // líneas de ayuda
  ctx.font = '12px Silkscreen';
  ctx.fillStyle = '#f4e8d0';
  def.lines.forEach((ln, i) => {
    ctx.fillText(ln, bx+16, by+40 + i*lineH);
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
