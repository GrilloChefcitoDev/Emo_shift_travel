/* ============================================================
   EMO-SHIFT TRAVEL v5.0 — MÓDULO 8: TILE & LEVEL HELPERS
   Módulo separado desde index3.html (código original intacto)
   ------------------------------------------------------------
   v13.24 — AgentC (Principal Level Designer) — 2 mejoras de tiles:
     (A) FADE 400ms en plataformas de Miedo (H): al soltar Miedo,
         las H siguen sólidas y se desvanecen durante 24 frames
         leyendo p.fearReleaseTimer (definido por OTRO agente en
         07_player.js; se lee con guardia defensiva).
     (B) OLA IRA-SOBRE-AGUA-CALMA: dash de Ira apuntando al agua
         (W) genera una sola onda mineral que impulsa a Nara hacia
         arriba a 1.5x su velocidad de salto. Dibujo con primitivas
         canvas (arc + rect) aquí mismo; NO se toca 14_render.js.
   ============================================================ */
"use strict";
// ============================================================
// MÓDULO 8: TILE & LEVEL HELPERS
// ============================================================
function tileAt(tx,ty){
  if(!Game.currentLevel) return ' ';
  const data = Game.currentLevel.data;
  if(ty<0||ty>=data.length||tx<0||tx>=data[0].length) return ' ';
  return data[ty][tx];
}
// ¿El tile (tx,ty) es sólido? # siempre; B si no está roto; H solo con MIEDO activo.
// v7.0: G compuerta (sólida hasta que un botón la abra); Y cristal frágil (sólido
// hasta que se quiebra tras pisarlo un tiempo).
// v12 — LÍMITE SUPERIOR DEL MUNDO: ty<0 se considera SÓLIDO (techo invisible)
// para que Nara no pueda escapar por encima del mapa. El dash ascendente
// también se detendrá al chocar contra este techo (manejado en 07_player.js).
//
// v13.24 (A) — FADE DE MIEDO: el gate de H pasa de "Miedo activo" a
// "Miedo activo OR (fearReleaseTimer > 0)". El 4º argumento opcional
// `fearRelease` lo pasan SOLO moveX/moveY (este archivo) con
// p.fearReleaseTimer; el resto de callers (07_player.js) no lo pasan
// y reciben undefined → el gate cae al comportamiento original
// (emotion==='miedo'), sin romperlos. Guardia defensiva contra
// fearReleaseTimer ausente (aún no definido por el otro agente).
function isSolidAt(tx,ty,emotion,fearRelease){
  // v12 — techo del mundo: filas por encima del mapa son sólidas
  if(ty < 0) return true;
  const t = tileAt(tx,ty);
  if(t==='#') return true;
  if(t==='B'){ const s = Game.tileState[ty] && Game.tileState[ty][tx]; return s && !s.broken; }
  // v13.24 (A): H sólida mientras Miedo activo, O durante el fade de
  // 400ms (24 frames) tras soltar Miedo (fearReleaseTimer > 0).
  if(t==='H'){
    if(emotion==='miedo') return true;
    if(fearRelease != null && fearRelease > 0) return true;
    return false;
  }
  if(t==='G'){ const s = Game.tileState[ty] && Game.tileState[ty][tx]; return s && !s.open; }
  if(t==='Y'){ const s = Game.tileState[ty] && Game.tileState[ty][tx]; return s && !s.broken; }
  return false;
}
// Crea el estado mutable por tile (barreras rotas, compuertas, cristales, botones...) al cargar un nivel.
// v13.24 (A): se añaden fearFade (0..1, alpha de fade para H) y fearSolid
// (bool, si la H es sólida ahora) para que 14_render.js los lea sin que
// este archivo toque el render. Otro agente integra la lectura en 14_render.js.
function initTileState(){
  const data = Game.currentLevel.data;
  // v7.0 / P04: open (compuerta G), pressed (botón O / interruptor Z), timer (cuenta
  // atrás del cristal Y), regenTimer (regeneración de Y), springCd (enfriamiento de J).
  Game.tileState = data.map(row => row.split('').map(()=>({
    broken:false, animTime:Math.random()*100, open:false, pressed:false, timer:0,
    regenTimer:0, springCd:0,
    fearFade:0, fearSolid:false   // v13.24 (A): estado de fade de H para el render
  })));
}
function updateTileTimers(){
  if(!Game.currentLevel || !Game.tileState) return;
  const data = Game.currentLevel.data;
  const players = typeof getActivePlayers === 'function' ? getActivePlayers() : [Player];
  for(let ty=0; ty<Game.tileState.length; ty++){
    const stRow = Game.tileState[ty];
    const row = data[ty];
    if(!stRow || !row) continue;
    for(let tx=0; tx<stRow.length; tx++){
      const st = stRow[tx];
      if(!st) continue;
      if(st.springCd > 0) st.springCd--;
      if(row[tx] === 'Y' && st.broken && st.regenTimer > 0){
        st.regenTimer--;
        if(st.regenTimer <= 0){
          // Esperar a que ningún jugador solape el tile antes de materializar el cristal
          const rx = tx * CFG.TILE, ry = ty * CFG.TILE;
          const blocked = players.some(pl => pl && pl.active && !pl.dead &&
            pl.x < rx + CFG.TILE && pl.x + pl.w > rx && pl.y < ry + CFG.TILE && pl.y + pl.h > ry);
          if(!blocked){
            st.broken = false;
            st.timer = 0;
            spawnParticle(rx + CFG.TILE/2, ry + CFG.TILE/2, '#bfe8f0', {spread:1.4, life:16, size:2, gravity:0});
          } else {
            st.regenTimer = 10;
          }
        }
      }
    }
  }
}
// Devuelve la lista de tiles sólidos que intersectan el rectángulo dado — el corazón de todas las colisiones.
// v13.24 (A): 6º arg opcional `fearRelease` se forward a isSolidAt para que
// las H sigan sólidas durante el fade. Backward-compatible.
function rectVsLevel(px,py,pw,ph,emotion,fearRelease){
  const hits = [];
  const tx0 = Math.floor(px/CFG.TILE), tx1 = Math.floor((px+pw-1)/CFG.TILE);
  const ty0 = Math.floor(py/CFG.TILE), ty1 = Math.floor((py+ph-1)/CFG.TILE);
  for(let ty=ty0;ty<=ty1;ty++){
    for(let tx=tx0;tx<=tx1;tx++){
      if(isSolidAt(tx,ty,emotion,fearRelease)){
        hits.push({tx,ty, x:tx*CFG.TILE, y:ty*CFG.TILE, w:CFG.TILE, h:CFG.TILE, type:tileAt(tx,ty)});
      }
    }
  }
  return hits;
}
function breakDashBarrier(h){
  const state = Game.tileState[h.ty] && Game.tileState[h.ty][h.tx];
  if(!state || state.broken) return;
  state.broken = true;
  spawnBreakParticles(h.x+CFG.TILE/2, h.y+CFG.TILE/2, '#d2492a');
  Audio.sfx('dash');
  // v13.23 — Auditoría AAA: el Comité (FASE 2.D) exige hit-stop de
  // 40-70 ms al romper con Ira y PROHÍBE ralentí >80 ms. v13.22 usó
  // 6 frames (100 ms) → violaba ambos. Corregido a 3 frames (50 ms):
  // peso sin cine. La sacudida de 8 px se mantiene (decaimiento 0.85).
  if(typeof triggerHitStop === 'function') triggerHitStop(3);
  if(typeof triggerImpactRing === 'function'){
    triggerImpactRing(h.x+CFG.TILE/2, h.y+CFG.TILE/2, '#d2492a', {r0:6, r1:30, life:15, essential:true});
  }
  if(Game.settings && Game.settings.shakeAmount > 0){
    Game.camera.shake = Math.max(Game.camera.shake, 8 * Game.settings.shakeAmount);
  }
}
// Mueve al jugador en X resolviendo colisiones contra el nivel (empuja hacia fuera del tile y anula vx).
// v13.24 (A): pasa p.fearReleaseTimer a rectVsLevel para que las H sigan
// sólidas durante el fade de 400ms tras soltar Miedo.
function moveX(p, amount){
  p.x += amount;
  const hits = rectVsLevel(p.x, p.y, p.w, p.h, p.emotion, p.fearReleaseTimer);
  for(const h of hits){
    if(amount > 0){
      p.x = h.x - p.w;
      if(p.dashTimer>0 && p.emotion==='ira' && h.type==='B'){
        breakDashBarrier(h);
      } else { p.vx = 0; p.dashTimer = 0; }
    } else if(amount < 0){
      p.x = h.x + h.w;
      if(p.dashTimer>0 && p.emotion==='ira' && h.type==='B'){
        breakDashBarrier(h);
      } else { p.vx = 0; p.dashTimer = 0; }
    }
  }
}
// Mueve al jugador en Y resolviendo colisiones; al chocar hacia abajo marca grounded y aplana vy.
// v13.24 (A): pasa p.fearReleaseTimer a rectVsLevel (mismo motivo que moveX).
function moveY(p, amount){
  p.y += amount;
  const hits = rectVsLevel(p.x, p.y, p.w, p.h, p.emotion, p.fearReleaseTimer);
  for(const h of hits){
    if(amount > 0){
      p.y = h.y - p.h;
      if(p.vy > 4) {
        Audio.sfx(p.vy > 8 ? 'landHard' : 'land');
        if(p.vy > 8 && Game.settings.shakeAmount > 0) Game.camera.shake = Math.max(Game.camera.shake, 3*Game.settings.shakeAmount);
      }
      p.vy = 0; p.grounded = true;
    } else if(amount < 0){
      // Solo un dash vertical ascendente puede romper barreras B. Un salto
      // normal mantiene la colisión y evita que las cajas pierdan su función.
      if(p.dashTimer>0 && p.dashVertical < 0 && p.emotion==='ira' && h.type==='B'){
        breakDashBarrier(h);
      } else {
        p.y = h.y + h.h;
        p.vy = 0;
      }
    }
  }
}

// ============================================================
// v7.0 — ELEMENTOS INTERACTIVOS DEL SUELO
// Resorte (J), cristal frágil (Y), botón+compuerta (O/G) e
// interruptor de emoción (Z). Se llama 1 vez por jugador y frame
// justo después de moveY(), para que 'grounded' ya esté calculado.
// ============================================================
const EMOTION_CYCLE = ['ira','calma','miedo','alegria'];

// Recorre los tiles que solapan el cuerpo del jugador Y la fila justo bajo
// sus pies, y aplica el efecto de cada elemento interactivo.
// v9.0 FIX (bug del resorte): los elementos de SUELO (resorte J, botón O,
// interruptor Z) viven en la fila donde descansan los pies. Al estar de pie
// sobre ellos, el cuerpo ocupa la fila de arriba, así que el escaneo antiguo
// (solo ty0..ty1) nunca los ve y el resorte parecía "no funcionar". Ahora
// se incluye también la fila de los pies (feetTy), que es donde ocurre todo.
//
// v13.24 — Añade: (A) actualización por frame del estado de fade de H
// (updateFearFade) y de las olas minerales (updateMineralWaves), una sola
// vez por frame (guard P1 en co-op); (B) detección de dash-de-Ira-recién-
// iniciado sobre agua (W) para disparar la ola mineral.
function updateTileInteractions(p){
  if(!Game.currentLevel || Game.exitAnim) return;
  const tx0 = Math.floor(p.x/CFG.TILE), tx1 = Math.floor((p.x+p.w-1)/CFG.TILE);
  const ty0 = Math.floor(p.y/CFG.TILE), ty1 = Math.floor((p.y+p.h-1)/CFG.TILE);
  const feetTy = Math.floor((p.y+p.h+2)/CFG.TILE);   // fila justo bajo los pies

  // v13.24 — Estado global por frame (fade de H + olas). Solo P1 en co-op
  // para no duplicar; ambos jugadores disparan su propia ola abajo.
  if(!p.isP2){
    if(typeof updateFearFade === 'function') updateFearFade();
    if(typeof updateMineralWaves === 'function') updateMineralWaves();
  }

  for(let ty=ty0;ty<=feetTy;ty++){   // v9.0: incluye la fila de los pies
    for(let tx=tx0;tx<=tx1;tx++){
      const t = tileAt(tx,ty);
      const st = Game.tileState[ty] && Game.tileState[ty][tx];
      if(!st) continue;
      const cx = tx*CFG.TILE+CFG.TILE/2, cy = ty*CFG.TILE+CFG.TILE/2;

      // ---- RESORTE (J): impulso vertical fuerte ----
      // Rebota al pisarlo (caída o caminar sobre él). Refresca el doble salto y el dash aéreo.
      // v9.0 / P04: noCut preserva altura; springCd evita doble conteo en el mismo rebote.
      if(t==='J' && p.vy >= -0.5 && (!st.springCd || st.springCd <= 0)){
        p.vy = CFG.SPRING_VY;
        p.grounded = false;
        p.coyote = 0;
        p._jumpCutApplied = false;
        p.noCut = CFG.SPRING_NO_CUT || 34; // impulso externo: sube los ~6 tiles completos
        p.usedDoubleJump = false;          // el resorte recarga la ALEGRÍA
        p.airDashUsed = false;             // y el dash aéreo de IRA
        st.springCd = CFG.SPRING_COOLDOWN || 6;
        p.stretch = 1; p.squash = 0;
        Game.stats.springs = (Game.stats.springs||0) + 1;
        Audio.sfx('djump');
        for(let i=0;i<10;i++) spawnParticle(cx, ty*CFG.TILE, '#ffc890', {spread:2.2, life:18, size:2, gravity:0.18, upward:1});
        if(Game.stats.springs === 10) unlockAchievement('saltarines');
      }

      // ---- BOTÓN DE PRESIÓN (O): abre TODAS las compuertas (G) del nivel ----
      else if(t==='O' && !st.pressed){
        st.pressed = true;
        let opened = 0;
        for(let gy=0;gy<Game.tileState.length;gy++){
          for(let gx=0;gx<Game.tileState[gy].length;gx++){
            if(tileAt(gx,gy)==='G' && !Game.tileState[gy][gx].open){
              Game.tileState[gy][gx].open = true; opened++;
              for(let i=0;i<12;i++) spawnParticle(gx*CFG.TILE+CFG.TILE/2, gy*CFG.TILE+CFG.TILE/2, '#ffc890', {spread:2.5, life:26, size:2, gravity:0.05});
            }
          }
        }
        Game.stats.buttons = (Game.stats.buttons||0) + 1;
        Audio.sfx('switch');
        if(opened > 0 && !p.isP2) showToast('COMPUERTA ABIERTA', 'El mecanismo de la estación cede. El camino queda libre.');
        if(Game.stats.buttons === 5) unlockAchievement('puzzlero');
      }

      // ---- INTERRUPTOR DE EMOCIÓN (Z): rota a la siguiente emoción al vuelo ----
      else if(t==='Z' && !st.pressed){
        st.pressed = true;
        const next = EMOTION_CYCLE[(EMOTION_CYCLE.indexOf(p.emotion)+1) % 4];
        switchEmotion(p, next);
        Game.stats.emotionSwitches = (Game.stats.emotionSwitches||0) + 1;
        Audio.sfx('resonance');
      }
    }
  }

  // ---- CRISTAL FRÁGIL (Y): se agrieta bajo los pies y se quiebra ----
  // v7.0: se detecta por POSICIÓN de pies (no por 'grounded', que oscila cada
  // 2 frames al estar a ras de tile) — el cristal aguanta BRITTLE_FRAMES reales.
  const feetY = p.y + p.h;
  const onBrittleTop = p.vy >= -0.1 && Math.abs(feetY - feetTy*CFG.TILE) < 6;
  if(onBrittleTop){
    for(let tx=tx0;tx<=tx1;tx++){
      if(tileAt(tx,feetTy) !== 'Y') continue;
      const st = Game.tileState[feetTy][tx];
      if(st.broken) continue;
      st.timer++;
      if(st.timer === 1) Audio.sfx('crouch');          // primer crujido
      if(st.timer === 16 || st.timer === 32){
        Audio.sfx('steam');
        spawnParticle(tx*CFG.TILE+CFG.TILE/2, feetTy*CFG.TILE+CFG.TILE/2, '#bfe8f0', {spread:1.6, life:14, size:1, gravity:0.1});
      }
      const brittleLimit = CFG.BRITTLE_FRAMES + (p.emotion === 'miedo' ? (CFG.BRITTLE_FEAR_BONUS || 15) : 0);
      if(st.timer >= brittleLimit){
        st.broken = true;
        st.regenTimer = CFG.BRITTLE_REGEN_FRAMES || 240;
        Game.stats.brittle = (Game.stats.brittle||0) + 1;
        Audio.sfx('enemyDeath');
        if(typeof triggerImpactRing === 'function'){
          triggerImpactRing(tx*CFG.TILE+CFG.TILE/2, feetTy*CFG.TILE+CFG.TILE/2, '#bfe8f0', {r0:4, r1:22, life:14});
        }
        for(let i=0;i<16;i++) spawnParticle(tx*CFG.TILE+CFG.TILE/2, feetTy*CFG.TILE+CFG.TILE/2, i%2?'#bfe8f0':'#7ab8c8', {spread:3, life:26, size:2, gravity:0.22});
        if(Game.stats.brittle === 15) unlockAchievement('demolidor');
      }
    }
  }

  // ============================================================
  // v13.24 (B) — OLA IRA-SOBRE-AGUA-CALMA
  // Cuando Nara está sobre una superficie de agua (W = superficie de
  // Calma; en Calma se puede pisar, en otras emociones se hunde) Y acaba
  // de iniciar un dash de Ira apuntando al agua (dash descendente, o dash
  // horizontal atravesando agua — nunca dash ascendente, que apunta lejos
  // del agua), se genera UNA sola onda mineral (sin chispas, sin vapor)
  // que impulsa a Nara hacia arriba a 1.5x su velocidad de salto,
  // reemplazando el dash. Lectura de la interfaz: p.emotion / p.dashTimer
  // / p.dashVertical los define OTRO agente en 07_player.js; aquí se
  // consumen con guardias defensivas.
  // ============================================================
  // dashJustStarted: transición de dashTimer <=0 a >0 en este frame.
  const dashJustStarted = (p._prevDashTimer == null || p._prevDashTimer <= 0) && p.dashTimer > 0;
  if(dashJustStarted && p.emotion === 'ira' && p.dashVertical !== -1){
    // ¿Nara toca agua? Escanea cuerpo + fila bajo los pies.
    let waterTx = -1, waterTy = -1;
    for(let ty=ty0; ty<=feetTy && waterTx<0; ty++){
      for(let tx=tx0; tx<=tx1; tx++){
        if(tileAt(tx,ty) === 'W'){ waterTx = tx; waterTy = ty; break; }
      }
    }
    if(waterTx >= 0){
      const waveX = waterTx*CFG.TILE + CFG.TILE/2;
      const waveY = waterTy*CFG.TILE;        // superficie del agua (top del tile W)
      spawnMineralWave(waveX, waveY, p.facing);
      // Cancela el dash y aplica impulso ascendente 1.5x la velocidad de salto.
      p.dashTimer = 0;
      p.dashVertical = 0;
      p.dashDir = 0;
      p.vx = 0;
      p.vy = CFG.JUMP_VEL * 1.5;             // JUMP_VEL<0 → hacia arriba
      p.grounded = false;
      p.coyote = 0;
      p.airDashUsed = false;
      p._jumpCutApplied = false;
      p.stretch = 1;
      p.noCut = 30;                          // preserva el impulso del corte de salto
      Game.stats = Game.stats || {};
      Game.stats.waveBoosts = (Game.stats.waveBoosts||0) + 1;
      Audio.sfx('dash');
    }
  }
  p._prevDashTimer = p.dashTimer;   // para detectar el inicio del dash el próximo frame
}

// ============================================================
// v13.24 (A) — FADE DE 400ms EN PLATAFORMAS DE MIEDO (H)
// Expone por tile, en Game.tileState[ty][tx], el estado de fade:
//   .fearFade   — alpha 0..1 (1 = Miedo activo, decrece a 0 durante
//                 los 24 frames de fearReleaseTimer, 0 = invisible).
//   .fearSolid  — bool (true mientras la H deba considerarse sólida
//                 para el render / lecturas externas).
// 14_render.js (otro agente) puede leer estos campos para pintar las
// H con alpha = fearFade en lugar del gate binario em==='miedo'. Este
// archivo NO toca 14_render.js. La COLISIÓN real se resuelve por la
// vía del 4º arg de isSolidAt/rectVsLevel (moveX/moveY pasan
// p.fearReleaseTimer); este estado es la fuente canónica para el
// render y para cualquier otro lector.
// En co-op, cualquiera con Miedo (o en fade) mantiene todas las H
// visibles (render compartido); la colisión sigue siendo por-jugador.
// ============================================================
let _lastFearFadeApplied = -1;
function updateFearFade(){
  if(!Game.currentLevel || !Game.tileState) return;
  const data = Game.currentLevel.data;
  let fade = 0;
  if(typeof getActivePlayers === 'function'){
    for(const pl of getActivePlayers()){
      if(!pl) continue;
      if(pl.emotion === 'miedo'){ fade = 1; break; }
      if(pl.fearReleaseTimer != null && pl.fearReleaseTimer > 0){
        fade = Math.max(fade, pl.fearReleaseTimer / 24);
      }
    }
  } else if(typeof Player !== 'undefined' && Player){
    if(Player.emotion === 'miedo') fade = 1;
    else if(Player.fearReleaseTimer != null && Player.fearReleaseTimer > 0)
      fade = Player.fearReleaseTimer / 24;
  }
  // Optimización: evitar escanear el mapa completo si el nivel de fade no cambió
  if(fade === 0 && _lastFearFadeApplied === 0) return;
  _lastFearFadeApplied = fade;
  const solid = fade > 0;
  for(let ty=0; ty<data.length; ty++){
    const row = data[ty];
    const stRow = Game.tileState[ty];
    if(!stRow) continue;
    for(let tx=0; tx<row.length; tx++){
      if(row[tx] !== 'H') continue;
      const st = stRow[tx];
      if(!st) continue;
      st.fearFade = fade;
      st.fearSolid = solid;
    }
  }
}

// ============================================================
// v13.24 (B) — OLA MINERAL (render efímero)
// Una SOLA onda por disparo (no chispas, no vapor, no partículas).
// Ciclo de vida ~22 frames: se ensancha, sube-baja ligeramente y
// desvanece. Se dibuja con primitivas canvas (arc aplanado + rects)
// en drawMineralWaves(); el agente de render la llama desde
// 14_render.js (este archivo no lo toca). Paleta mineral de Calma,
// SIN neón.
// ============================================================
function spawnMineralWave(x, y, dir){
  if(!Game.mineralWaves) Game.mineralWaves = [];
  Game.mineralWaves.push({
    x, y,
    life: 22, maxLife: 22,
    w0: CFG.TILE * 0.8,    // semiancho inicial (~22px)
    w1: CFG.TILE * 2.4,    // semiancho final (~67px) — se ensancha
    dir: dir || 0,
  });
}
function updateMineralWaves(){
  if(!Game.mineralWaves) return;
  for(let i=Game.mineralWaves.length-1; i>=0; i--){
    const w = Game.mineralWaves[i];
    w.life--;
    if(w.life <= 0) Game.mineralWaves.splice(i,1);
  }
}
// Dibuja todas las olas minerales activas. Primitivas canvas simples.
// ctx y Game.camera son globales (definidos en 14_render.js / game
// state). Guardia defensiva: si ctx no está disponible, no-op.
function drawMineralWaves(){
  if(typeof ctx === 'undefined') return;
  if(!Game.mineralWaves || Game.mineralWaves.length === 0) return;
  if(!Game.camera) return;
  const camX = Game.camera.x, camY = Game.camera.y;
  for(const w of Game.mineralWaves){
    const t = 1 - w.life / w.maxLife;             // 0 → 1 a lo largo de la vida
    const sx = w.x - camX;
    const sy = w.y - camY;
    const halfW = w.w0 + (w.w1 - w.w0) * t;        // ensanchamiento
    const rise = -10 * Math.sin(t * Math.PI);      // sube y vuelve a bajar
    const alpha = 0.85 * (1 - t);                  // desvanecimiento
    // Cresta mineral: semicírculo aplanado verticalmente (arc + scale).
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(sx, sy + rise);
    ctx.scale(1, 0.32);
    ctx.fillStyle = '#6a8a92';   // mineral Calma — NO neón
    ctx.beginPath();
    ctx.arc(0, 0, halfW, Math.PI, 0);              // semicírculo superior = cresta
    ctx.fill();
    ctx.restore();
    // Línea de espuma (primitiva rect) — mineral claro.
    ctx.save();
    ctx.globalAlpha = alpha * 0.6;
    ctx.fillStyle = '#cdd8d4';
    ctx.fillRect(sx - halfW, sy + rise - 1, halfW * 2, 1);
    ctx.restore();
    // Base agitada del agua (primitiva rect) — mineral oscuro Calma.
    ctx.save();
    ctx.globalAlpha = alpha * 0.4;
    ctx.fillStyle = '#345058';
    ctx.fillRect(sx - halfW, sy + rise, halfW * 2, 2);
    ctx.restore();
  }
}
