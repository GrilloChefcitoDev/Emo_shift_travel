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
// ============================================================
// Paleta de ambiente independiente de EMOTION_INFO: la escena cambia de tono,
// pero se conserva el tratamiento cromático original del personaje principal.
const SCENE_PALETTE_BASE = {
  ira:     { skyTop:'#21161a', skyBot:'#21161a', parallaxFar:'#302027', parallaxMid:'#281b22', glow:'#DB9972', accent:'#C45B3D' },
  calma:   { skyTop:'#14232b', skyBot:'#14232b', parallaxFar:'#1c3038', parallaxMid:'#192a31', glow:'#92B8AA', accent:'#548A82' },
  miedo:   { skyTop:'#1c1c2a', skyBot:'#1c1c2a', parallaxFar:'#292837', parallaxMid:'#222332', glow:'#B1A2C2', accent:'#806E9C' },
  alegria: { skyTop:'#20251c', skyBot:'#20251c', parallaxFar:'#2c3025', parallaxMid:'#252a22', glow:'#D0C27D', accent:'#A99B55' },
  neutral: { skyTop:'#19212a', skyBot:'#19212a', parallaxFar:'#242b33', parallaxMid:'#1c252d', glow:'#C2A66A', accent:'#A093B6' }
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
  // v12.6 — paletas de estación nocturna: piedra fría, reflejos ciruela,
  // cobre y vegetación desaturada. Cada emoción cambia el ambiente sin
  // alterar el arte ni los colores de Nara.
  ira:     { dirt:'#68434b', dirtD:'#3d2931', dirtL:'#80555d', stone:'#98727b', stoneL:'#b18a8e', stoneD:'#614650', grass:'#6d8961', grassD:'#475f4d', grassL:'#91a174' },
  calma:   { dirt:'#3a5660', dirtD:'#263e49', dirtL:'#4d6d75', stone:'#78929a', stoneL:'#96adb0', stoneD:'#4e6872', grass:'#5c8c80', grassD:'#3c655d', grassL:'#8bb29c' },
  miedo:   { dirt:'#4b485d', dirtD:'#302f42', dirtL:'#625e73', stone:'#89849a', stoneL:'#a7a0ad', stoneD:'#5c596f', grass:'#746d88', grassD:'#4d4a63', grassL:'#9991a5' },
  alegria: { dirt:'#59543b', dirtD:'#39372c', dirtL:'#716a4b', stone:'#969071', stoneL:'#b1a989', stoneD:'#676248', grass:'#899653', grassD:'#5d6d42', grassL:'#afb77c' },
  neutral: { dirt:'#484d52', dirtD:'#2d353b', dirtL:'#62686b', stone:'#868d91', stoneL:'#a3a8a7', stoneD:'#5c646a', grass:'#758976', grassD:'#4f6658', grassL:'#9aaa8b' },
};

// Variantes de material por mundo. Mantienen el mismo sombreado y lectura
// de tile, con cambios moderados de piedra, tierra y vegetación.
const WORLD_TILE_PAL = {
  1:{ dirt:'#5b4843',dirtD:'#392f2c',dirtL:'#776157',stone:'#918476',stoneL:'#b0a28c',stoneD:'#5c4b47',grass:'#75815f',grassD:'#4b5b46',grassL:'#9ba17a',flower:'#bd8b83',mushroom:'#a4614e' },
  2:{ dirt:'#48585b',dirtD:'#2d3b40',dirtL:'#637477',stone:'#829496',stoneL:'#a4b1ad',stoneD:'#53696d',grass:'#668276',grassD:'#455f59',grassL:'#90a492',flower:'#b7a194',mushroom:'#8f6d59' },
  3:{ dirt:'#514957',dirtD:'#35303d',dirtL:'#6b6170',stone:'#88818f',stoneL:'#aaa2aa',stoneD:'#5d5666',grass:'#687c72',grassD:'#475c57',grassL:'#93a18d',flower:'#b38e9a',mushroom:'#936658' },
  4:{ dirt:'#625347',dirtD:'#40372f',dirtL:'#786756',stone:'#9b8a72',stoneL:'#b7a486',stoneD:'#6b5e50',grass:'#788363',grassD:'#53634c',grassL:'#a0a17b',flower:'#c19a81',mushroom:'#a06c4e' },
  5:{ dirt:'#484b57',dirtD:'#30343e',dirtL:'#626875',stone:'#858c96',stoneL:'#a8adb0',stoneD:'#585e69',grass:'#657b76',grassD:'#435c59',grassL:'#8da098',flower:'#a68c9a',mushroom:'#896859' }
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
// 2) SUELO — bloque de tierra estilo pixel-art (tile 28x28)
// Estructura: tierra con motas + piedras redondeadas incrustadas,
// césped arriba si está expuesto, bordes oscuros laterales/inferior.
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
  // --- piedras redondeadas incrustadas (0-2 por tile) ---
  const nStones = Math.floor(tileRand(tx,ty,7)*3);   // 0, 1 o 2
  for(let i=0;i<nStones;i++){
    const sw = 5 + Math.floor(tileRand(tx,ty,i*3+1)*4);   // ancho 5-8
    const sh = 4 + Math.floor(tileRand(tx,ty,i*3+2)*3);   // alto 4-6
    const px = sx + 2 + Math.floor(tileRand(tx,ty,i*3+3)*(T-sw-4));
    const py = sy + 6 + Math.floor(tileRand(tx,ty,i*3+4)*(T-sh-10));
    // sombra de la piedra
    ctx.fillStyle = P.stoneD;
    ctx.fillRect(px+1, py+1, sw, sh);
    // cuerpo
    ctx.fillStyle = P.stone;
    ctx.fillRect(px, py, sw, sh-1);
    ctx.fillRect(px+1, py-1, sw-2, sh+1);
    // brillo superior
    ctx.fillStyle = P.stoneL;
    ctx.fillRect(px+1, py, Math.max(2,sw-4), 1);
    ctx.fillRect(px+1, py+1, 1, 1);
  }
  // --- césped (solo si la cara superior está expuesta) ---
  const above = tileAt(tx, ty-1);
  const exposedTop = !(above==='#' || above==='B');
  if(exposedTop){
    const gh = 8;
    ctx.fillStyle = P.grass;
    ctx.fillRect(sx, sy, T, gh);
    // franja oscura de transición tierra-césped
    ctx.fillStyle = P.grassD;
    ctx.fillRect(sx, sy+gh-2, T, 2);
    // muescas del borde inferior del césped (irregular, estilo pixel)
    for(let x=0;x<T;x+=4){
      const dip = Math.floor(tileRand(tx,ty,x+99)*3);
      ctx.fillStyle = P.grass;
      ctx.fillRect(sx+x, sy+gh-2, 2, dip);
    }
    // brillos del césped (briznas claras)
    ctx.fillStyle = P.grassL;
    for(let i=0;i<5;i++){
      const bx = Math.floor(tileRand(tx,ty,i+200)* (T-2));
      const by = Math.floor(tileRand(tx,ty,i+250)* 3);
      ctx.fillRect(sx+bx, sy+by, 1, 2);
    }
    // briznas que sobresalen por encima del tile
    for(let i=0;i<3;i++){
      const bx = Math.floor(tileRand(tx,ty,i+300)* (T-2));
      if(tileRand(tx,ty,i+310) > 0.35){
        ctx.fillStyle = P.grassL;
        ctx.fillRect(sx+bx, sy-2, 1, 2);
      }
    }
  }
  // --- bordes laterales e inferior expuestos ---
  const leftT = tileAt(tx-1, ty), rightT = tileAt(tx+1, ty), below = tileAt(tx, ty+1);
  if(!(leftT==='#' || leftT==='B')){
    ctx.fillStyle = P.dirtD;
    ctx.fillRect(sx, sy, 2, T);
  }
  if(!(rightT==='#' || rightT==='B')){
    ctx.fillStyle = P.dirtD;
    ctx.fillRect(sx+T-2, sy, 2, T);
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
