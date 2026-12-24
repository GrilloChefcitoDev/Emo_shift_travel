/* ============================================================
   EMO-SHIFT TRAVEL v7.0 — MÓDULO 10: BOSS (4 mecánicas ÚNICAS)
   ------------------------------------------------------------
   Cada jefe tiene un identidad de combate PROPIA y distinta:
     ECO MENOR (L3)              → DISPAROS: triple dirigido,
                                   ráfaga radial y lluvia celeste.
     GUARDIÁN DEL SILENCIO (L6)  → SIN proyectiles: martyizaje,
                                   ondas de choque por el suelo,
                                   embestida y pilares de silencio.
     ESPEJO ROTO (L9)            → CLONES espejo que imitan tu
                                   posición + teletransporte.
     LA VOZ ORIGINAL (L12)       → MEZCLA de los 3: fase 1 disparos,
                                   fase 2 sismo, fase 3 clones, y la
                                   fase 4 combina todo.
   Todos se golpean con DASH de IRA (1 + SHIFT). Tras cada ataque
   queda un breve "recover" (ventana de castigo).
   ============================================================ */
"use strict";

// Estado del jefe. Los arrays extra (v7) guardan ondas, clones y pilares.
const Boss = {
  x:0, y:0, w:80, h:100, vx:0, vy:0,
  hp:12, maxHp:12, phase:1, stateTimer:0, attackTimer:0,
  hitFlash:0, alive:true, projectiles:[], type:'menor',
  // v7.0 — extras de las mecánicas nuevas:
  state:'idle',        // sub-estado del ataque en curso (slam_tell, slam, charge...)
  stateT:0,            // frames dentro del sub-estado
  shockwaves:[],       // ondas de choque terrestres (Guardián / Final)
  clones:[],           // clones espejo (Espejo Roto / Final)
  pylons:[],           // pilares de silencio (Guardián fase 3)
  tpAlpha:1,           // transparencia durante el teletransporte
  defeatTimer:0,       // v12.9 — permite terminar la disolución del Eco Menor
  hpTrail:12,          // estela suave de daño en barra HUD
  shotTell:0,          // duración de telegrafía previa al disparo
  pendingShotPhase:1,  // fase pendiente del disparo
  qte:null,            // QTE de resonancia (reservado al jefe final L12)
  lightningTells:[],   // P04: avisos verticales previos al rayo fase 3
  tpTargetX:null, tpTargetY:null, // P04: destino anticipado revelable con Miedo
};

// Prepara la pelea de jefe al entrar al nivel: vida, fase, posición, estado inicial y contadores del logro "impecable".
// v9.0 / P04: barra continua de HP por fases (sin rellenar 100% en cada fase).
function initBoss(){
  const data = Game.currentLevel.data;
  const worldW = data[0].length * CFG.TILE;
  Boss.type = Game.currentLevel.bossType || 'menor';
  const dims = {
    menor:    { w:78, h:96,  hp:12 },
    guardian: { w:104, h:108, hp:16 },
    espejo:   { w:74, h:100, hp:12 },
    final:    { w:96, h:118, hp:24 },
  };
  const d = dims[Boss.type] || dims.menor;
  Boss.w = d.w; Boss.h = d.h;
  Boss.x = worldW/2 - Boss.w/2;
  Boss.y = 3 * CFG.TILE;
  Boss.vx = 0; Boss.vy = 0;
  Boss.maxHp = d.hp;
  Boss.hp = Boss.maxHp;
  Boss.hpTrail = Boss.maxHp;
  Boss.phase = 1;
  Boss.stateTimer = 0;
  Boss.attackTimer = 90;
  Boss.hitFlash = 0;
  Boss.alive = true;
  Boss.projectiles = [];
  Boss.state = 'idle';
  Boss.stateT = 0;
  Boss.shockwaves = [];
  Boss.clones = [];
  Boss.pylons = [];
  Boss.lightningTells = [];
  Boss.tpTargetX = null;
  Boss.tpTargetY = null;
  Boss.tpAlpha = 1;
  Boss.defeatTimer = 0;
  Boss.shotTell = 0;
  Boss.pendingShotPhase = 1;
  Boss.qte = null;
  Boss.espejoSide = -1;
  Boss.espejoAttackIndex = 0;
  Boss.slamTargetY = 0;
  Game.stats.bossHits = 0;
}

// Ancho del nivel en píxeles (atajos usados por la IA del jefe).
function worldW(){ return Game.currentLevel.data[0].length * CFG.TILE; }
// Alto del nivel en píxeles.
function worldH(){ return Game.currentLevel.data.length * CFG.TILE; }

// Emoción dominante de la fase actual (tiñe aura, proyectiles y partículas).
function bossPhaseEmotion(){
  const phaseEmotions = { menor:['ira','calma','miedo'], guardian:['ira','calma','miedo'], espejo:['miedo','ira','calma'], final:['ira','calma','miedo','alegria'] };
  const phases = phaseEmotions[Boss.type] || ['ira','calma','miedo'];
  return phases[Boss.phase-1] || 'ira';
}

function startShotTell(ph){
  Boss.state = 'shot_tell';
  Boss.stateT = 0;
  Boss.pendingShotPhase = ph;
  Boss.shotTell = ph >= 3 ? 26 : 22;
  Audio.sfx('crouch');
}

// Elige el ataque siguiente según el TIPO de jefe y su fase (mecánicas únicas por jefe).
function chooseAttack(){
  const ph = Boss.phase;
  if(Boss.type === 'menor'){
    startShotTell(ph);                                     // identidad: DISPAROS con telegrafía
  } else if(Boss.type === 'guardian'){
    // identidad: FÍSICO — nunca dispara
    const r = Math.random();
    if(ph >= 3 && r < 0.3 && Boss.pylons.length < 2) spawnPylons();
    else if(ph >= 2 && r < 0.55) startCharge();
    else startSlam();
  } else if(Boss.type === 'espejo'){
    // Ritmo legible y alternado: una copia anuncia su embestida, luego el
    // jefe cambia de lado en corto alcance. Sin teletransportes al azar.
    if(Boss.espejoAttackIndex % 2 === 0){
      spawnClones(ph >= 3 ? 2 : 1);
      Boss.state = 'recover';
      Boss.stateT = 0;
    } else {
      startTeleport();
    }
    Boss.espejoAttackIndex++;
  } else { // final: MEZCLA de las 3 mecánicas, una por fase + todo en la 4
    if(ph === 1) startShotTell(1);
    else if(ph === 2) startSlam();
    else if(ph === 3){ Math.random() < 0.5 ? startTeleport() : spawnClones(1); }
    else {
      startFinalResonance();
    }
  }
}

// -------- MECÁNICA 1 (Eco Menor / Final fase 1): PATRONES DE DISPARO --------
// Fase 1: triple dirigido · Fase 2: ráfaga radial · Fase 3: lluvia celeste.
function bossShotPattern(p){
  const info = EMOTION_INFO[bossPhaseEmotion()];
  const players = getActivePlayers().filter(pl => !pl.dead);
  const target = players[0] || Player;
  if(p <= 1){
    // triple dirigido en abanico
    for(let i=0;i<3;i++){
      const dx = target.x - Boss.x;
      Boss.projectiles.push({x: Boss.x+Boss.w/2, y: Boss.y+Boss.h, vx: dx*0.012 + (i-1)*1.5, vy: -5, gravity: 0.22, r: 6, life: 120, color: info.glow, type: 'fire'});
    }
    Audio.sfx('echo');
  } else if(p === 2){
    // ráfaga radial de 8
    for(let i=0;i<8;i++){
      const a = (i/8)*Math.PI*2;
      Boss.projectiles.push({x: Boss.x+Boss.w/2, y: Boss.y+Boss.h/2, vx: Math.cos(a)*2.4, vy: Math.sin(a)*2.4, gravity: 0, r: 7, life: 170, color: info.glow, type: 'water'});
    }
    Audio.sfx('valve');
  } else {
    // lluvia celeste: aviso vertical de 30 ticks antes del rayo + 2 proyectiles dirigidos
    const tx = target.x + target.w/2;
    Boss.lightningTells.push({ x: tx, timer: 30, maxTimer: 30, color: info.glow });
    for(let i=0;i<2;i++){
      const dx = (target.x - Boss.x) * 0.012 + (i===0?-2:2);
      Boss.projectiles.push({x: Boss.x+Boss.w/2, y: Boss.y+Boss.h, vx: dx, vy: -5.5, gravity: 0.22, r: 6, life: 120, color: info.glow, type: 'fire'});
    }
    Audio.sfx('switch');
  }
}

// -------- MECÁNICA 2 (Guardián / Final fase 2): SISMO Y EMBESTIDA --------
// Comienza el MARTILLO: se sitúa sobre el jugador y cae en picado (telegrafiado).
function startSlam(){
  Boss.state = 'slam_tell'; Boss.stateT = 0;
  Audio.sfx('switch');
}
// Comienza la EMBESTIDA: baja al suelo y carga horizontalmente.
function startCharge(){
  Boss.state = 'charge_tell'; Boss.stateT = 0;
  const players = getActivePlayers().filter(pl => !pl.dead);
  const target = players[0] || Player;
  Boss.chargeDir = (target.x > Boss.x) ? 1 : -1;
  Audio.sfx('switch');
}
// Encuentra la Y del suelo bajo una X (para apoyar el coloso y sus ondas).
// v7.0: `fromY` permite escanear DESDE una altura — en las arenas de jefe el
// techo también es sólido, y sin esto el coloso se apoyaba en el techo (fila 0).
function groundYAt(px, fromY){
  const data = Game.currentLevel.data;
  const tx = Math.max(0, Math.min(data[0].length-1, Math.floor(px/CFG.TILE)));
  const startTy = (fromY !== undefined) ? Math.max(0, Math.floor(fromY/CFG.TILE)) : 0;
  for(let ty=startTy; ty<data.length; ty++){
    if(data[ty][tx] === '#') return ty*CFG.TILE;
  }
  return (fromY !== undefined) ? fromY : worldH() - CFG.TILE;   // sin suelo: conserva la altura
}
// Crea 2 ondas de choque que corren por el suelo hacia los lados (saltables).
function spawnShockwaves(cx){
  const gy = groundYAt(cx, Boss.y + Boss.h);   // desde los pies del coloso (no desde el techo)
  for(const dir of [-1, 1]){
    Boss.shockwaves.push({ x:cx, y:gy, dir:dir, life:110, r:0 });
  }
  Audio.sfx('landHard');
  if(Game.settings && Game.settings.shakeAmount > 0){
    Game.camera.shake = Math.max(Game.camera.shake || 0, 10 * Game.settings.shakeAmount);
  }
  if(typeof triggerImpactRing === 'function'){
    triggerImpactRing(cx, gy - 4, '#d2bd84', {r0:8, r1:44, life:20, essential:true});
  }
  for(let i=0;i<24;i++){
    spawnParticle(cx, gy, '#c9b8a0', {spread:3.2, life:24, size:2, gravity:0.25, upward:0.5});
  }
}

// -------- MECÁNICA 2b (Guardián fase 3): PILARES DE SILENCIO --------
// Pila estacionaria que emite un anillo de silencio pulsante. Se destruye con dash.
function spawnPylons(){
  const players = getActivePlayers().filter(pl => !pl.dead);
  const target = players[0] || Player;
  for(let i=0;i<2;i++){
    // colócalos a ambos lados del jugador, sobre suelo real
    let px = target.x + (i===0 ? -140 : 140);
    px = Math.max(60, Math.min(worldW()-60, px));
    const gy = groundYAt(px, target.y + target.h);
    Boss.pylons.push({ x:px, y:gy, cd:80, ring:0, life:720 });
  }
  if(!target.isP2) showToast('PILARES DE SILENCIO', 'Destrúyelos con dash antes de que resuenen.');
  Audio.sfx('valve');
}

// -------- MECÁNICA 3 (Espejo Roto / Final fase 3): CLONES + TELETRANSPORTE --------
// Crea N clones espejo: reflejan la posición del jugador respecto al
// centro de la arena.
// v11 — BALANCE ESPEJO ROTO: los clones ya no se ignoran tan fácil.
// Cada clon sigue reflejando tu posición con retardo (identidad
// conservada) pero además, con un cooldown propio, se QUEBRA en
// sitio (señal legible) y EMBISTE hacia donde estabas. Esquivable:
// el tell dura 26 frames sin moverse.
function spawnClones(n){
  const players = getActivePlayers().filter(pl => !pl.dead);
  const target = players[0] || Player;
  for(let i=0;i<n;i++){
    const reflectedX = worldW() - (target.x + target.w/2) - 9 + (i===0?0:60);
    const mirrorSideX = target.x + target.w/2 + (Boss.espejoSide < 0 ? 1 : -1) * (148 + i*42) - 9;
    const mx = Boss.type === 'espejo' ? mirrorSideX : reflectedX;
    Boss.clones.push({
      x: Math.max(10, Math.min(worldW()-28, mx)), y: target.y,
      w:18, h:26, life:Boss.type === 'espejo' ? 360 : 600, flicker:0,
      emotion: target.emotion, facing: -target.facing,
      // v11 — ciclo de embestida del clon
      lungeCd: Boss.type === 'espejo' ? 82 : 130 + Math.floor(Math.random()*70),
      lungeTell: 0,
      lungeT: 0,
      lungeVx: 0,
      lungeVy: 0,
    });
  }
  Audio.sfx('resonance');
  if(Boss.type === 'espejo' && !target.isP2){
    showToast('ESPEJO ROTO', 'Tus copias te imitan... y embisten. No te quedes quieta.');
  }
}
// Comienza el teletransporte: se desvanece, reaparece en otra X y queda 1s vulnerable.
function startTeleport(){
  Boss.state = 'tp'; Boss.stateT = 0;
  const players = getActivePlayers().filter(pl => !pl.dead);
  const target = players[0];
  if(Boss.type === 'espejo' && target){
    const nextSide = Boss.espejoSide * -1;
    const tx = target.x + target.w/2 + nextSide*112 - Boss.w/2;
    Boss.tpTargetX = Math.max(24, Math.min(worldW()-Boss.w-24, tx));
    Boss.tpTargetY = Math.max(36, target.y + target.h/2 - Boss.h + 8);
  } else {
    let rx = 40 + Math.random() * (worldW() - 160);
    if(target && Math.abs(rx - target.x) < 90) rx = Math.min(worldW() - Boss.w - 30, rx + 120);
    Boss.tpTargetX = rx;
    Boss.tpTargetY = Boss.y;
  }
  Audio.sfx('wind');
}

// Ataque firma del jefe final: las cuatro emociones se anuncian juntas,
// pero dejan una ventana clara para leer el patrón y colocarse.
function startFinalResonance(){
  Boss.state = 'resonance_tell';
  Boss.stateT = 0;
  Boss.resonanceOrigin = Boss.x + Boss.w / 2;
  Audio.sfx('resonance');
}

// Cerebro del jefe: mueve según su tipo, avanza ataques, controla colisiones de TODAS sus mecánicas, la invulnerabilidad y las transiciones de fase.
function updateBoss(){
  // tras morir: deja que proyectiles se apaguen y lanza el Outro cinematográfico del jefe
  if(!Boss.alive){
    if(Boss.defeatTimer>0){
      Boss.defeatTimer--;
      if(Boss.defeatTimer === 0 && !Boss._outroPlayed && typeof CinematicDirector !== 'undefined'){
        Boss._outroPlayed = true;
        CinematicDirector.startBossOutro(Boss.type, Game.levelKey, Boss.x, Boss.y, Boss.w, Boss.h);
      }
    }
    for(let i=Boss.projectiles.length-1;i>=0;i--){
      Boss.projectiles[i].life--;
      if(Boss.projectiles[i].life <= 0) Boss.projectiles.splice(i,1);
    }
    Boss.shockwaves = []; Boss.clones = []; Boss.pylons = []; Boss.lightningTells = [];
    return;
  }
  Boss.stateTimer++;
  Boss.stateT++;
  if(Boss.hitFlash>0) Boss.hitFlash--;
  if(Boss.hpTrail > Boss.hp) Boss.hpTrail = Math.max(Boss.hp, Boss.hpTrail - 0.08);
  else if(Boss.hpTrail < Boss.hp) Boss.hpTrail = Boss.hp;

  // P04: Actualizar avisos de rayo vertical (30 ticks de telegrafía antes de lanzar el rayo)
  for(let i=Boss.lightningTells.length-1; i>=0; i--){
    const lt = Boss.lightningTells[i];
    lt.timer--;
    if(lt.timer <= 0){
      Boss.projectiles.push({x: lt.x, y: -20, vx: 0, vy: 12, gravity: 0, r: 8, life: 90, color: lt.color || '#f59a75', type: 'lightning'});
      Audio.sfx('dash');
      Boss.lightningTells.splice(i, 1);
    }
  }

  // QTE de resonancia en quiebre a última fase de L12 (con accesibilidad y pausa ante pérdida de foco)
  if(Boss.qte && Boss.qte.active){
    const focusPaused = (typeof CinematicDirector !== 'undefined' && CinematicDirector.isPausedByFocus());
    if(!focusPaused){
      Boss.qte.t++;
      if(Boss.qte.mode === 'auto' && Boss.qte.t >= Math.floor(Boss.qte.maxT * 0.58)){
        triggerBossQTE(true);
      } else if(Boss.qte.mode === 'hold'){
        const interactHeld = (typeof Controls !== 'undefined' && typeof Controls.isPressed === 'function' && Controls.isPressed('p1', 'interact', keys))
          || (typeof CinematicDirector !== 'undefined' && CinematicDirector._gamepadPrevBtn);
        if(interactHeld){
          Boss.qte.holdProgress = (Boss.qte.holdProgress || 0) + 1;
          if(Boss.qte.holdProgress >= (Boss.qte.holdGoal || 38)){
            triggerBossQTE(true);
          }
        } else if(Boss.qte.holdProgress > 0){
          Boss.qte.holdProgress = Math.max(0, Boss.qte.holdProgress - 0.5);
        }
      }
      if(Boss.qte && Boss.qte.active && Boss.qte.t >= Boss.qte.maxT){
        Boss.qte.active = false;
        Boss.qte.resolved = true;
        Boss.qte.success = false;
        Boss.state = 'recover';
        Boss.stateT = 0;
        showToast('ECO DISPERSADO', 'La Voz retoma el pulso. Sigue adelante.');
      }
    }
  }
  if(Boss.qte && Boss.qte.flash > 0) Boss.qte.flash--;

  // v9.1 FIX CRÍTICO: el attackTimer JAMÁS se decrementaba — el jefe
  // se quedaba en 'idle' indefinidamente y NUNCA atacaba. Ahora baja 1
  // por frame SOLO cuando está en idle (durante un sub-estado de
  // ataque como slam/charge/tp/recover ya hay maquinaria propia).
  if(Boss.state === 'idle' && Boss.attackTimer > 0 && !(Boss.qte && Boss.qte.active)) Boss.attackTimer--;

  const maxPhases = { menor:3, guardian:3, espejo:3, final:4 };
  const info = EMOTION_INFO[bossPhaseEmotion()];
  const players = getActivePlayers().filter(pl => !pl.dead && pl.active);

  // ---------- MOVIMIENTO BASE por tipo ----------
  if(Boss.type === 'guardian'){
    // coloso bajo y pesado: flota a ras de suelo con vaivén lento
    const gy = groundYAt(Boss.x + Boss.w/2, Boss.y + Boss.h + 20);
    const targetY = gy - Boss.h - 6 + Math.sin(Boss.stateTimer*0.03)*8;
    Boss.y += (targetY - Boss.y) * 0.06;
    const target = players[0];
    if(target && Boss.state === 'idle') Boss.x += Math.sign(target.x - Boss.x) * 0.4;
  } else if(Boss.type === 'espejo'){
    // El Espejo se mantiene en la misma zona vertical del jugador y cambia
    // de flanco a una distancia fija, para que siempre entre en cámara y en
    // alcance de dash. Los demás voladores conservan su altura de diseño.
    const target = players[0];
    if(target && Boss.state === 'idle'){
      const desiredX = target.x + target.w/2 + Boss.espejoSide*112 - Boss.w/2;
      const desiredY = Math.max(36, target.y + target.h/2 - Boss.h + 8);
      Boss.x += (Math.max(24, Math.min(worldW()-Boss.w-24, desiredX)) - Boss.x) * 0.10;
      Boss.y += (desiredY - Boss.y) * 0.12;
    }
  } else {
    // flotadores clásicos (menor / espejo / final)
    const targetY = 3*CFG.TILE + Math.sin(Boss.stateTimer*0.02)*20;
    Boss.y += (targetY - Boss.y) * 0.05;
    const target = players[0];
    if(target && Boss.state === 'idle') Boss.x += Math.sign(target.x - Boss.x) * Math.min(Math.abs(target.x - Boss.x)*0.01, 1);
  }

  // ---------- SUB-ESTADOS DE ATAQUE (Eco Menor/Guardián/Espejo/Final) ----------
  if(Boss.state === 'shot_tell'){
    if(Boss.stateT >= (Boss.shotTell || 22)){
      bossShotPattern(Boss.pendingShotPhase || Boss.phase);
      Boss.state = 'recover';
      Boss.stateT = 0;
    }
  } else if(Boss.state === 'resonance_tell'){
    // Cuatro pulsos, uno por emoción. El jugador puede cruzar los huecos
    // entre ondas; no es un ataque inevitable por estar en la arena.
    if(Boss.stateT === 1) spawnParticle(Boss.x+Boss.w/2, Boss.y+Boss.h/2, '#d8c88f', {spread:2, life:46, size:4, gravity:0});
    if(Boss.stateT > 38){
      bossShotPattern(3);
      spawnShockwaves(Boss.x + Boss.w/2);
      spawnClones(1);
      Boss.state = 'recover';
      Boss.stateT = 0;
    }
  } else if(Boss.state === 'slam_tell'){
    // telegrafía: se sitúa sobre el jugador, tiembla y MARCA el punto de caída
    const target = players[0];
    if(target) Boss.x += ((target.x + target.w/2 - Boss.w/2) - Boss.x) * 0.15;
    Boss.slamTargetY = groundYAt(Boss.x + Boss.w/2, Boss.y + Boss.h);
    if(Boss.stateT > 34){ Boss.state = 'slam'; Boss.vy = 15; Audio.sfx('dash'); }
  } else if(Boss.state === 'slam'){
    Boss.y += Boss.vy;
    const gy = groundYAt(Boss.x + Boss.w/2, Boss.y + Boss.h);
    if(Boss.y + Boss.h >= gy){
      Boss.y = gy - Boss.h;
      spawnShockwaves(Boss.x + Boss.w/2);        // ← ondas por el suelo
      Boss.state = 'recover'; Boss.stateT = 0;
    }
  } else if(Boss.state === 'charge_tell'){
    // baja a ras de suelo y se inclina (telegrafía de la embestida)
    const gy = groundYAt(Boss.x + Boss.w/2, Boss.y + Boss.h);
    Boss.y += (gy - Boss.h - 4 - Boss.y) * 0.2;
    if(Boss.stateT > 26){ Boss.state = 'charge'; Boss.stateT = 0; Audio.sfx('bossHit'); }
  } else if(Boss.state === 'charge'){
    // embiste: atraviesa la arena; tocarlo hace daño
    Boss.x += Boss.chargeDir * 6.5;
    if(Game.time%2===0) spawnParticle(Boss.x + (Boss.chargeDir>0?0:Boss.w), Boss.y+Boss.h-8, '#c9b8a0', {spread:1.5, life:14, size:2, gravity:0.2});
    for(const pl of players){
      if(pl.dashHitGrace <= 0 && rectOverlap(pl.x, pl.y, pl.w, pl.h, Boss.x, Boss.y, Boss.w, Boss.h)){
        damagePlayer(pl, 1, Boss.x + Boss.w/2);
      }
    }
    if(Boss.stateT > 55 || Boss.x < 30 || Boss.x + Boss.w > worldW()-30){
      Boss.state = 'recover'; Boss.stateT = 0;
    }
  } else if(Boss.state === 'recover'){
    // ventana de castigo: el jefe queda aturdido tras su ataque
    const recoveryWindow = Boss.type === 'espejo' ? 72 : 46;
    if(Boss.stateT > recoveryWindow){ Boss.state = 'idle'; Boss.attackTimer = Math.max(62, 118 - Boss.phase*10); }
  } else if(Boss.state === 'tp'){
    if(Boss.type === 'espejo'){
      // Fade corto, salto determinista al otro flanco y recuperación abierta.
      if(Boss.stateT < 9){
        Boss.tpAlpha = Math.max(0.12, 1 - Boss.stateT/10);
      } else if(Boss.stateT === 9){
        Boss.espejoSide *= -1;
        if(Boss.tpTargetX != null){
          Boss.x = Boss.tpTargetX;
          Boss.y = Boss.tpTargetY != null ? Boss.tpTargetY : Boss.y;
        }
        Boss.tpTargetX = null; Boss.tpTargetY = null;
        spawnParticle(Boss.x+Boss.w/2, Boss.y+Boss.h/2, info.glow, {spread:4, life:30, size:2, gravity:0});
      } else if(Boss.stateT < 18){
        Boss.tpAlpha = Math.min(1, (Boss.stateT-9)/9);
      } else {
        Boss.tpAlpha = 1; Boss.state = 'recover'; Boss.stateT = 0;
      }
    } else {
      if(Boss.stateT < 22){
        Boss.tpAlpha = Math.max(0, 1 - Boss.stateT/22);
      } else if(Boss.stateT === 22){
        if(Boss.tpTargetX != null) Boss.x = Boss.tpTargetX;
        Boss.tpTargetX = null; Boss.tpTargetY = null;
        spawnParticle(Boss.x+Boss.w/2, Boss.y+Boss.h/2, info.glow, {spread:4, life:30, size:2, gravity:0});
      } else if(Boss.stateT < 44){
        Boss.tpAlpha = Math.min(1, (Boss.stateT-22)/22);
      } else {
        Boss.tpAlpha = 1; Boss.state = 'idle';
        Boss.attackTimer = 70;
      }
    }
  } else if(Boss.attackTimer <= 0){
    chooseAttack();
    Boss.attackTimer = 90 - Boss.phase*10;   // los de solo disparo usan este timer
  }

  // ---------- ONDAS DE CHOQUE ----------
  for(let i=Boss.shockwaves.length-1;i>=0;i--){
    const w = Boss.shockwaves[i];
    w.x += w.dir * 3.2; w.life--; w.r = Math.sin(w.life*0.15)*3;
    w.y = groundYAt(w.x, w.y - 10);           // se pega al suelo real (baja escaleras)
    if(w.life <= 0 || w.x < 10 || w.x > worldW()-10){ Boss.shockwaves.splice(i,1); continue; }
    if(Game.time%3===0) spawnParticle(w.x, w.y, '#c9b8a0', {spread:1, life:14, size:2, gravity:0.2, upward:0.5});
    for(const pl of players){
      // hitbox BAJA: se salta con un salto normal
      if(rectOverlap(pl.x, pl.y, pl.w, pl.h, w.x-10, w.y-16, 20, 16)){
        damagePlayer(pl, 1, w.x);
      }
    }
  }

  // ---------- CLONES ESPEJO ----------
  for(let i=Boss.clones.length-1;i>=0;i--){
    const c = Boss.clones[i];
    c.life--;
    const target = players[0];

    // v11 — CICLO DE EMBESTIDA DEL CLON (Espejo Roto):
    //   seguimiento reflejado → tell (se quiebra en sitio, 26f)
    //   → embiste hacia donde estás (26f) → vuelve a seguir.
    if(c.lungeT > 0){
      // Embistiendo: velocidad fijada al final del tell (esquivable)
      c.x += c.lungeVx;
      c.y += c.lungeVy;
      c.lungeT--;
      if(c.lungeT <= 0){
        c.lungeCd = Boss.type === 'espejo'
          ? 95 + Boss.phase*8
          : 150 + Math.floor(Math.random()*80) + (3 - Math.min(3, Boss.phase))*20;
      }
    } else if(c.lungeTell > 0){
      // Quebrándose: NO se mueve (ventana de reacción legible)
      c.lungeTell--;
      if(c.lungeTell <= 0){
        if(target){
          const dx = (target.x + target.w/2) - (c.x + c.w/2);
          const dy = (target.y + target.h/2) - (c.y + c.h/2);
          const dist = Math.max(1, Math.hypot(dx, dy));
          c.lungeVx = (dx/dist) * 5.2;
          c.lungeVy = (dy/dist) * 5.2;
        }
        c.lungeT = 26;
        Audio.sfx('dash');
      }
    } else {
      // Seguimiento reflejado con retardo (comportamiento original)
      if(target){
        const mx = Boss.type === 'espejo'
          ? target.x + target.w/2 + (Boss.espejoSide < 0 ? 1 : -1)*148 - c.w/2
          : worldW() - (target.x + target.w/2) - c.w/2;
        c.x += (mx - c.x) * 0.08;
        c.y += (target.y - c.y) * 0.08;
        c.emotion = target.emotion;
        c.facing = -target.facing;
      }
      c.lungeCd--;
      if(c.lungeCd <= 0 && Boss.state !== 'tp'){
        c.lungeTell = 26;
        Audio.sfx('crouch');
      }
    }
    c.flicker = Math.sin(Game.time*0.3 + i)*0.15;
    if(c.life <= 0){ Boss.clones.splice(i,1); continue; }
    for(const pl of players){
      if(rectOverlap(pl.x, pl.y, pl.w, pl.h, c.x, c.y, c.w, c.h)){
        if(pl.dashTimer > 0 && pl.emotion === 'ira'){
          // el dash de IRA destruye al clon
          Boss.clones.splice(i,1);
          pl.dashHitGrace = CFG.DASH_HIT_GRACE || 4;
          Game.stats.dashKills = (Game.stats.dashKills||0) + 1;
          if(Game.stats.dashKills === 30) unlockAchievement('cazador');
          Audio.sfx('enemyDeath');
          if(typeof triggerHitStop === 'function') triggerHitStop(2);
          if(typeof triggerImpactRing === 'function'){
            triggerImpactRing(c.x+9, c.y+13, EMOTION_INFO[c.emotion].glow, {r0:6, r1:28, life:15});
          }
          if(typeof registerCombatComboHit === 'function') registerCombatComboHit(pl, 3, c.x+9, c.y+13);
          for(let j=0;j<18;j++) spawnParticle(c.x+9, c.y+13, EMOTION_INFO[c.emotion].glow, {spread:3, life:24, size:2, gravity:0.05});
          break;
        } else if(pl.dashHitGrace <= 0){
          damagePlayer(pl, 1, c.x + c.w/2);
        }
      }
    }
  }

  // ---------- PILARES DE SILENCIO ----------
  for(let i=Boss.pylons.length-1;i>=0;i--){
    const py = Boss.pylons[i];
    py.life--; py.cd--;
    if(py.life <= 0){ Boss.pylons.splice(i,1); continue; }
    // anillo pulsante: se expande y daña en su frente
    if(py.cd <= 0){
      py.cd = 150; py.ring = 1;
      Audio.sfx('echo');
    }
    if(py.ring > 0){
      py.ring += 2.6;
      const rr = py.ring;
      if(rr > 110) py.ring = 0;
      else {
        for(const pl of players){
          const dx = (pl.x+pl.w/2) - py.x, dy = (pl.y+pl.h/2) - (py.y-20);
          const dist = Math.sqrt(dx*dx + dy*dy);
          if(Math.abs(dist - rr) < 10) damagePlayer(pl, 1, py.x);
        }
      }
    }
    // destructible con dash (contrajuego: rompe el pilar y abre ventana extendida de recuperación del Guardián)
    for(const pl of players){
      if(pl.dashTimer > 0 && pl.emotion === 'ira' &&
         rectOverlap(pl.x, pl.y, pl.w, pl.h, py.x-14, py.y-52, 28, 52)){
        Boss.pylons.splice(i,1);
        pl.dashHitGrace = CFG.DASH_HIT_GRACE || 4;
        if(Boss.type === 'guardian' && Boss.state !== 'charge'){
          Boss.state = 'recover';
          Boss.stateT = -24;
        }
        Game.stats.dashKills = (Game.stats.dashKills||0) + 1;
        Audio.sfx('enemyDeath');
        if(typeof registerCombatComboHit === 'function') registerCombatComboHit(pl, 3, py.x, py.y-30);
        for(let j=0;j<20;j++) spawnParticle(py.x, py.y-30, '#9a8ac4', {spread:3, life:26, size:2, gravity:0.1});
        break;
      }
    }
  }

  // ---------- GOLPE DEL JUGADOR (dash de IRA) ----------
  // Durante el teletransporte el jefe es intocable (está "en otra capa").
  const canBeHit = Boss.type === 'espejo'
    ? (Boss.state === 'recover' || Boss.state === 'idle') && Boss.tpAlpha > 0.9
    : Boss.state !== 'tp' && Boss.state !== 'charge' && Boss.tpAlpha > 0.5;
  if(canBeHit){
    for(const p of players){
      const hitPad = Boss.type === 'espejo' ? 8 : 0;
      if(p.dashTimer > 0 && p.emotion === 'ira' && rectOverlap(p.x, p.y, p.w, p.h, Boss.x-hitPad, Boss.y-hitPad, Boss.w+hitPad*2, Boss.h+hitPad*2)){
        if(Boss.hitFlash <= 0){
          Boss.hp--;
          Boss.hitFlash = 12;
          p.dashHitGrace = CFG.DASH_HIT_GRACE || 4;
          if(Game.settings && Game.settings.shakeAmount > 0){
            Game.camera.shake = Math.max(Game.camera.shake || 0, 6 * Game.settings.shakeAmount);
          }
          Audio.sfx('bossHit');
          if(typeof triggerHitStop === 'function') triggerHitStop(3);
          if(typeof triggerImpactRing === 'function'){
            triggerImpactRing(Boss.x+Boss.w/2, Boss.y+Boss.h/2, info.glow, {r0:10, r1:46, life:18, essential:true});
          }
          if(typeof registerCombatComboHit === 'function') registerCombatComboHit(p, 6, Boss.x+Boss.w/2, Boss.y+Boss.h/2, { critical: true });
          if(typeof spawnImpactFlashBurst === 'function'){
            spawnImpactFlashBurst(Boss.x+Boss.w/2, Boss.y+Boss.h/2, info.glow, 16);
          } else {
            for(let i=0;i<20;i++) spawnParticle(Boss.x+Boss.w/2, Boss.y+Boss.h/2, info.glow, {spread:4, life:30, size:2, gravity:0.05});
          }
          const maxPh = maxPhases[Boss.type] || 3;
          if(Boss.hp <= 0){
            bossPhaseDown(p, maxPh);
          } else {
            // P04 (GP-06 Opción A): Barra continua de HP dividida en umbrales de fase
            const nextPhase = Math.min(maxPh, 1 + Math.floor(((Boss.maxHp - Boss.hp) / Boss.maxHp) * maxPh));
            if(nextPhase > Boss.phase){
              bossPhaseDown(p, maxPh, nextPhase);
            }
          }
        }
      }
    }
  }

  // ---------- PROYECTILES (mecánica de disparo) ----------
  for(let i=Boss.projectiles.length-1;i>=0;i--){
    const proj = Boss.projectiles[i];
    proj.x += proj.vx; proj.y += proj.vy;
    proj.vy += proj.gravity || 0;
    proj.life--;
    if(proj.life <= 0 || proj.x < 0 || proj.x > worldW() || proj.y > worldH()){
      Boss.projectiles.splice(i,1); continue;
    }
    for(const p of players){
      if(rectOverlap(proj.x-proj.r, proj.y-proj.r, proj.r*2, proj.r*2, p.x, p.y, p.w, p.h)){
        Boss.projectiles.splice(i,1);
        damagePlayer(p, 1, proj.x);
        return;
      }
    }
  }
  if(Game.time%2===0){
    for(const proj of Boss.projectiles) spawnParticle(proj.x, proj.y, proj.color, {spread:0.6, life:14, size:2, gravity:0});
  }
}

// Respuesta interactiva al QTE de resonancia del jefe (tecla reasignable, mando, clic o asistencia)
function triggerBossQTE(forceSuccess = false){
  if(!Boss.alive || !Boss.qte || !Boss.qte.active) return false;
  if(Boss.qte.mode === 'hold' && !forceSuccess){
    // En modo mantener, un toque inicial suma impulso en lugar de fallar instantáneamente
    Boss.qte.holdProgress = (Boss.qte.holdProgress || 0) + 10;
    if(Boss.qte.holdProgress < (Boss.qte.holdGoal || 38)) return true;
    forceSuccess = true;
  }
  const k = Boss.qte.t / Boss.qte.maxT;
  const perfect = forceSuccess || (k >= Boss.qte.hitStart && k <= Boss.qte.hitEnd);
  Boss.qte.active = false;
  Boss.qte.resolved = true;
  Boss.qte.success = perfect;
  Boss.qte.flash = 28;
  const info = EMOTION_INFO[bossPhaseEmotion()];
  if(perfect){
    Audio.sfx('resonance');
    if(Game.settings && Game.settings.shakeAmount > 0){
      Game.camera.shake = Math.max(Game.camera.shake || 0, 7 * Game.settings.shakeAmount);
    }
    Boss.state = 'recover';
    Boss.stateT = -30; // amplia la ventana de castigo
    Boss.hitFlash = 14;
    if(Boss.hp > 2) Boss.hp--;
    if(Player.hp < Player.maxHp){
      Player.hp = Math.min(Player.maxHp, Player.hp + 1);
      if(typeof updateHpBar === 'function') updateHpBar();
    }
    if(typeof registerCombatComboHit === 'function') registerCombatComboHit(Player, 15, Boss.x+Boss.w/2, Boss.y+Boss.h/2, { critical: true });
    if(typeof triggerImpactRing === 'function'){
      triggerImpactRing(Boss.x+Boss.w/2, Boss.y+Boss.h/2, '#d2bd84', {r0:14, r1:64, life:24, essential:true});
    }
    if(typeof spawnImpactFlashBurst === 'function'){
      spawnImpactFlashBurst(Boss.x+Boss.w/2, Boss.y+Boss.h/2, '#d2bd84', 18);
    }
    showToast('RESONANCIA PERFECTA', 'Ritmo sincronizado · +1 corazón y apertura de ataque.');
    for(let i=0;i<28;i++){
      const a = (i/28)*Math.PI*2;
      Game.particles.push({x:Boss.x+Boss.w/2, y:Boss.y+Boss.h/2, vx:Math.cos(a)*4.2, vy:Math.sin(a)*4.2, color:i%2?'#d2bd84':info.glow, life:38, maxLife:38, size:2.5, gravity:0});
    }
  } else {
    Audio.sfx('menu');
    Boss.state = 'recover';
    Boss.stateT = 0;
    showToast('PULSO PARCIAL', 'El eco vacila un instante.');
  }
  return true;
}

// P04 (GP-06 Opción A): Barra continua de HP por umbrales de fase + QTE reservado a L12 La Voz Original
function bossPhaseDown(p, maxPh, nextPhase){
  const info = EMOTION_INFO[bossPhaseEmotion()];
  if(Boss.hp > 0 && nextPhase && nextPhase > Boss.phase){
    Boss.phase = nextPhase;
    Boss.state = 'recover'; Boss.stateT = 0;   // respiro tras el cambio
    Boss.projectiles = [];
    Boss.lightningTells = [];
    Audio.sfx('bossPhase');
    if(typeof triggerImpactRing === 'function'){
      triggerImpactRing(Boss.x+Boss.w/2, Boss.y+Boss.h/2, info.glow, {r0:14, r1:62, life:24, essential:true});
    }
    if(Boss.type === 'final' && Boss.phase === maxPh){
      const qMode = (Game.settings && Game.settings.qteMode) || 'normal';
      const maxT = qMode === 'extended' || qMode === 'hold' ? 240 : (qMode === 'auto' ? 115 : 165);
      const hitStart = qMode === 'extended' ? 0.22 : 0.34;
      const hitEnd = qMode === 'extended' ? 0.88 : 0.78;
      Boss.qte = { active:true, mode:qMode, t:0, maxT, hitStart, hitEnd, holdProgress:0, holdGoal:38, resolved:false, success:false, flash:0 };
      const keyLbl = (typeof CinematicDirector !== 'undefined') ? CinematicDirector.getInteractPrompt() : 'E';
      if(!p.isP2){
        const msg = qMode === 'hold'
          ? 'Mantén [' + keyLbl + '] para sincronizar la resonancia.'
          : (qMode === 'auto' ? 'Sintonizando frecuencia automáticamente…' : 'Pulsa [' + keyLbl + '] cuando el marco dorado cierre sobre el núcleo.');
        showToast('CLÍMAX · RESONANCIA', msg);
      }
    } else if(!p.isP2){
      showToast('FASE '+Boss.phase, 'El eco cambia de ritmo y de patrón.');
    }
    for(let i=0;i<40;i++){
      const a = (i/40)*Math.PI*2;
      Game.particles.push({x:Boss.x+Boss.w/2, y:Boss.y+Boss.h/2, vx:Math.cos(a)*5, vy:Math.sin(a)*5, color: info.glow, life:50, maxLife:50, size:3, gravity:0});
    }
  } else {
    Boss.alive = false;
    Boss.hp = 0;
    Boss.qte = null;
    Boss._outroPlayed = false;
    Boss.lightningTells = [];
    Boss.state = 'defeat';
    // Breve disolución en vivo antes de iniciar el Outro cinematográfico del jefe
    Boss.defeatTimer = Boss.type === 'final' ? 68 : 54;
    Audio.sfx('bossPhase');
    if(Game.settings && Game.settings.shakeAmount > 0){
      Game.camera.shake = Math.max(Game.camera.shake || 0, 20 * Game.settings.shakeAmount);
    }
    if(typeof triggerImpactRing === 'function'){
      triggerImpactRing(Boss.x+Boss.w/2, Boss.y+Boss.h/2, '#f4e8d0', {r0:16, r1:82, life:28, essential:true});
    }
    for(let i=0;i<60;i++){
      const a = (i/60)*Math.PI*2;
      Game.particles.push({x:Boss.x+Boss.w/2, y:Boss.y+Boss.h/2, vx:Math.cos(a)*6, vy:Math.sin(a)*6, color: i%2===0?'#e89a5a':'#f4e8d0', life:70, maxLife:70, size:3, gravity:0.05});
    }
    Game.stats.bossesDefeated++;
    // v7.0 — logros de jefes: primero, todos y "sin una marca"
    if(Boss.type === 'menor') unlockAchievement('first_boss');
    if(!Game.stats.bossTypes) Game.stats.bossTypes = {};
    Game.stats.bossTypes[Boss.type] = true;
    if(['menor','guardian','espejo','final'].every(t => Game.stats.bossTypes[t])) unlockAchievement('all_bosses');
    if((Game.stats.bossHits||0) === 0) unlockAchievement('impecable');
    if(Game.currentLevel.isFinal) unlockAchievement('game_complete');
    if(!p.isP2) showToast('VICTORIA','El jefe se disuelve. Avanza hacia la puerta.');
    Game.fragmentsCollected = Game.fragmentsTotal;
    saveGame();
  }
}

// Comprobación simple de solape entre dos rectángulos (golpes del jefe y del jugador).
function rectOverlap(ax,ay,aw,ah,bx,by,bw,bh){
  return ax < bx+bw && ax+aw > bx && ay < by+bh && ay+ah > by;
}
