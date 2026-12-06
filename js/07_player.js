/* ============================================================
   EMO-SHIFT TRAVEL v5.0 — MÓDULO 7: PLAYER (P1 + P2)
   Módulo separado desde index3.html (código original intacto)
   ============================================================ */
"use strict";
// ============================================================
// MÓDULO 7: PLAYER (P1 + P2)
// ============================================================
function makePlayer(){
  return {
    x:0, y:0, w:18, h:26, vx:0, vy:0, facing:1,
    grounded:false, coyote:0, jumpBuffer:0,
    dashTimer:0, dashCooldown:0, dashDir:0,
    dashVertical:0,    // v12 — 0 = horizontal, -1 = arriba, +1 = abajo
    wallSliding:false, wallDir:0, wallJumpLock:0,
    emotion:'ira', prevEmotion:'ira', emotionBlend:1,
    animTime:0, state:'idle',
    dead:false, deathTimer:0,
    respawnX:0, respawnY:0,
    usedDoubleJump:false,
    crouching:false, lookingUp:false,
    interacting:false, interactCooldown:0,
    hitFlash:0, hitFlashColor:'#fff5dc', invuln:0,
    hurtTimer:0,      // v9.0: frames restantes de pose HERIDA (sprite hurt)
    noCut:0,          // v9.0: frames donde el salto NO se recorta (resorte)
    hp:3, maxHp:3,
    fragmentsCollected:0,
    isP2:false, active:true,
    levelDeaths:0,
    // v4.0 — animación y game feel
    runCycle:0,      // ciclo de carrera ligado a la velocidad real
    squash:0,        // aplastamiento al aterrizar (0..1)
    stretch:0,       // estiramiento al saltar (0..1)
    trail:[],        // fantasmas (afterimages) del dash
    scarf:null,      // bufanda dinámica (array de puntos)
    // v9.1 — animación de crouch suave (no squash): contador propio
    // que arranca en 0 al entrar a crouch y avanza 1/frame. El motor
    // PNG lo usa para mapear a jump frames 0,1,2 y al llegar al final
    // se congela ahí mientras la flecha abajo siga pulsada.
    crouchFrame:0,
    springOriginY:null,
    // v13.22 — Biblia AAA Fase 2.4 / Checklist #6: estela de afterimage
    // al cambiar de emoción. emotionTrailTimer cuenta los frames restantes
    // de la estela; emotionTrailEm guarda la emoción PREVIA (el color con
    // el que se dibujan los fantasmas).
    emotionTrailTimer:0,
    emotionTrailEm:null,
    emotionPulseTimer:0, // feedback breve al activar una emoción (no es un aura permanente)
    // v13.24 — Game feel (Agent D). Campos COMPARTIDOS que otros módulos
    // leen (audio, render). Este archivo es el ÚNICO que los define/inicializa.
    fearReleaseTimer:0,   // int frames: cuenta atrás tras salir de Miedo
    comboState:'none',    // 'none' | 'connect' | 'break' (audio lee capas según esto)
    tomásTableau:false,   // true 1 frame en el pico de un salto decisivo (render dibuja a Tomás)
    // Helpers internos (no compartidos): ventana de combo Miedo→Alegría y
    // detección del ápice del doble salto.
    _comboWindow:0,       // frames restantes de la ventana de combo (8 al abrir)
    _comboConsumed:false, // true si ya se conectó/rompió en la ventana actual
    _djumpArmed:false,    // true tras un doble salto, hasta detectar su ápice
    // Sistema de combo ofensivo (estrellas corazón por ataques encadenados)
    attackCombo:0,
    attackComboTimer:0,
    attackComboMaxTime:240,
    attackComboMult:1,
    attackComboEarned:0,
  };
}
const Player = makePlayer();
const Player2 = makePlayer();
Player2.isP2 = true;
Player2.emotion = 'calma';
Player2.prevEmotion = 'calma';

// Devuelve la lista de jugadores en juego: solo P1, o P1+P2 en modo co-op.
function getActivePlayers(){ return Game.coopMode ? [Player, Player2] : [Player]; }

// Devuelve al jugador a su estado neutral (velocidades, timers, agachado, estela...) sin cambiar su posición.
function resetPlayer(p){
  p.vx=0; p.vy=0; p.facing=1; p.grounded=false;
  p.coyote=0; p.jumpBuffer=0;
  p.dashTimer=0; p.dashCooldown=0; p.dashVertical=0;
  p.wallSliding=false; p.wallJumpLock=0;
  p.emotionBlend=1; p.animTime=0; p.state='idle';
  p.dead=false; p.deathTimer=0;
  p.usedDoubleJump=false;
  p.crouching=false; p.lookingUp=false;
  p.interacting=false; p.interactCooldown=0;
  p.hitFlash=0; p.hitFlashColor='#fff5dc'; p.invuln=0; p.hurtTimer=0; p.noCut=0;
  p.runCycle=0; p.squash=0; p.stretch=0;
  p.trail=[]; p.scarf=null;
  p.crouchFrame=0;
  p.springOriginY=null;
  // v13.22 — reset de la estela de cambio de emoción
  p.emotionTrailTimer=0; p.emotionTrailEm=null;
  p.emotionPulseTimer=0;
  // v13.24 — reset de campos compartidos de game feel (Agent D)
  p.fearReleaseTimer=0;
  p.comboState='none';
  p.tomásTableau=false;
  p._comboWindow=0; p._comboConsumed=false; p._djumpArmed=false;
  p.attackCombo=0; p.attackComboTimer=0; p.attackComboMaxTime=240; p.attackComboMult=1; p.attackComboEarned=0;
}

// Coloca al jugador en el tile P del nivel, define su emoción inicial, calcula el HP máximo (dificultad + mejora) y lo resetea.
// v9.3 — En co-op, P2 ya NO reaparece encima de P1: se busca una
// posición adyacente libre (con suelo y sin obstáculos). Esto
// resuelve la "animación duplicada" reportada en la auditoría:
// P1 y P2 estaban exactamente en el mismo tile P.
function spawnPlayerAtLevelStart(p, level){
  const data = level.data;
  for(let y=0;y<data.length;y++){
    for(let x=0;x<data[y].length;x++){
      if(data[y][x]==='P'){
        p.x = x*CFG.TILE + (CFG.TILE-p.w)/2;
        p.y = y*CFG.TILE + (CFG.TILE-p.h);
        // v9.3: si es P2 en co-op, busca un sitio adyacente seguro
        // para que no se dibuje encima de P1.
        if(Game.coopMode && p.isP2){
          const startX = p.x;
          const candidatesX = [startX + p.w + 4, startX - p.w - 4];
          let found = false;
          for(const candidateX of candidatesX){
            const insideMap = candidateX >= 0 &&
              candidateX + p.w <= data[0].length * CFG.TILE;
            const bodyClear = rectVsLevel(candidateX, p.y, p.w, p.h, p.emotion).length === 0;
            // debe haber suelo justo debajo (1px abajo)
            const hasFloor = rectVsLevel(candidateX, p.y + 1, p.w, p.h, p.emotion).length > 0;
            if(insideMap && bodyClear && hasFloor){
              p.x = candidateX;
              found = true;
              break;
            }
          }
          if(!found) console.warn('[EMO-SHIFT] No se encontró spawn seguro para P2 en', Game.levelKey);
        }
        p.respawnX = p.x;
        p.respawnY = p.y;
      }
    }
  }
  if(!p.isP2){
    p.emotion = level.emotion || 'ira';
  }
  p.prevEmotion = p.emotion;
  const hpBonus = Game.upgrades.maxHp || 0;
  p.maxHp = DIFFICULTY[Game.difficulty].hp + hpBonus;
  p.hp = p.maxHp;
  resetPlayer(p);
}


// ============================================================
// MÓDULO 9: PLAYER UPDATE
// ============================================================
function updatePlayer(p, ctrls){
  if(p.dead){
    p.deathTimer--;
    if(p.deathTimer<=0) respawnPlayer(p);
    return;
  }
  if(!p.active) return;
  const em = p.emotion;
  const info = EMOTION_INFO[em];
  const assistBonus = Game.settings.assistJump / 100;
  const wasGrounded = p.grounded;   // para detectar aterrizaje
  const vyBefore = p.vy;
  // v13.24 — Game feel (Agent D). Por defecto, cada frame:
  //  • tomásTableau dura 1 solo frame: se resetea aquí y se vuelve a
  //    poner true solo en el frame del disparo (ápice de doble salto o
  //    fin de dash). El render lo lee entre este updatePlayer y el siguiente.
  //  • comboState reposa en 'none'; los eventos 'connect'/'break' lo
  //    sobreescriben durante el frame en que ocurren (audio lee capas).
  //  • fearReleaseTimer decrementa (mín 0). Se pone a 24 en switchEmotion
  //    al salir de Miedo.
  p.tomásTableau = false;
  p.comboState = 'none';
  if(p.fearReleaseTimer > 0) p.fearReleaseTimer--;
  if(p.emotionPulseTimer > 0) p.emotionPulseTimer--;
  // Snapshot de dash al inicio del frame: para detectar el frame exacto
  // en que TERMINA un dash (transición dashTimer >0 → <=0, ya sea por
  // fin natural del timer o por colisión que lo anula en moveX/moveY).
  const wasDashing = p.dashTimer > 0;

  let moveDir = 0;
  if(Controls.isPressed(p.isP2?'p2':'p1', 'left', keys)) moveDir = -1;
  if(Controls.isPressed(p.isP2?'p2':'p1', 'right', keys)) moveDir = 1;
  if(moveDir !== 0 && !p.crouching) p.facing = moveDir;

  // v4.0 FIX: el agachado usaba "grounded" en cada frame para mantenerse, pero
  // al agacharse los pies quedan a ras del suelo y la física tarda 1-2 frames
  // en re-detectar el contacto (offset -1 de rectVsLevel) -> oscilaba sin parar.
  // Ahora la INTENCIÓN de agacharse es persistente: se entra en el suelo y se
  // mantiene mientras la tecla siga pulsada (levantándose si hay techo).
  const crouchHeld = Controls.isPressed(p.isP2?'p2':'p1', 'down', keys);
  if(!p.crouching){
    if(crouchHeld && p.grounded && Math.abs(p.vx) < 0.5){
      p.crouching = true; p.h = CFG.CROUCH_H; p.y += CFG.STAND_H - CFG.CROUCH_H;
      p.crouchFrame = 0;          // v9.1: arranca la animación de crouch
      Audio.sfx('crouch');
    }
  } else {
    const tryStand = !crouchHeld || p.vy < -1; // soltar tecla o saltar -> levantarse
    if(tryStand){
      const standHits = rectVsLevel(p.x, p.y - (CFG.STAND_H - CFG.CROUCH_H), p.w, CFG.STAND_H, em);
      if(standHits.length === 0){ p.crouching = false; p.y -= CFG.STAND_H - CFG.CROUCH_H; p.h = CFG.STAND_H; p.crouchFrame = 0; }
    }
  }
  // v9.1: el contador de crouch avanza mientras se esté agachado; el motor
  // PNG lo usa con loop=false, así que tras reproducir los 3 frames se
  // congela en el último (agachado completo) hasta soltar flecha abajo.
  if(p.crouching) p.crouchFrame++;
  p.lookingUp = Controls.isPressed(p.isP2?'p2':'p1', 'up', keys) && p.grounded && Math.abs(p.vx) < 0.5 && !p.crouching;

  if(p.interactCooldown > 0) p.interactCooldown--;
  if(Controls.wasJustPressed(p.isP2?'p2':'p1', 'interact', justPressed) && p.interactCooldown <= 0){
    p.interacting = true; p.interactCooldown = 30; Audio.sfx('interact');
    // v9.6 — Tiendas: si el jugador está cerca de una máquina expendedora
    // (tile 'M'), abre la tienda en vez de la "interacción" genérica.
    // Solo P1 abre la tienda (evita doble-apertura en co-op). Si P2 pulsa
    // E, no abre nada (pero puede comprar una vez abierta).
    // v9.6b FIX: el jugador NO tiene que estar encima del tile 'M'. Basta
    // con que esté ADYACENTE (a 1 tile de distancia). Por eso el escaneo
    // busca en tiles del cuerpo + 1 tile a izquierda y derecha.
    if(!p.isP2 && Game.state === 'playing'){
      const ptx0 = Math.floor(p.x/CFG.TILE) - 1;   // extiende 1 tile a la izq.
      const ptx1 = Math.floor((p.x+p.w-1)/CFG.TILE) + 1;  // +1 tile a la der.
      const pty0 = Math.floor(p.y/CFG.TILE);
      const pty1 = Math.floor((p.y+p.h-1)/CFG.TILE);
      const feetTy = Math.floor((p.y+p.h+2)/CFG.TILE);
      let foundMachine = false;
      for(let ty=pty0; ty<=feetTy && !foundMachine; ty++){
        for(let tx=ptx0; tx<=ptx1 && !foundMachine; tx++){
          if(tileAt(tx,ty)==='M'){
            // Verifica que esté cerca en píxeles (no muy lejos)
            const mx = tx*CFG.TILE + CFG.TILE/2;
            const my = ty*CFG.TILE + CFG.TILE/2;
            const dx = Math.abs(p.x + p.w/2 - mx);
            const dy = Math.abs(p.y + p.h/2 - my);
            if(dx < 60 && dy < 60){
              openShop();
              foundMachine = true;
            }
          }
        }
      }
      if(typeof readTutorialSign==='function') readTutorialSign(p);
    }
  } else { p.interacting = false; }

  if(p.wallJumpLock > 0){ p.wallJumpLock--; }
  else if(p.dashTimer<=0){
    if(moveDir !== 0 && !p.crouching){
      p.vx += moveDir * CFG.MOVE_ACCEL;
      const maxS = (p.crouching ? CFG.MAX_RUN_CROUCH : CFG.MAX_RUN) * (em==='ira' ? 1.12 : 1.0);
      p.vx = Math.max(-maxS, Math.min(maxS, p.vx));
    } else {
      p.vx *= p.grounded ? CFG.FRICTION_GROUND : CFG.FRICTION_AIR;
      if(Math.abs(p.vx)<0.1) p.vx = 0;
    }
  }

  if(Controls.wasJustPressed(p.isP2?'p2':'p1', 'jump', justPressed)){
    p.jumpBuffer = CFG.JUMP_BUFFER_FRAMES + Math.floor(assistBonus*4);
  }
  if(p.jumpBuffer>0) p.jumpBuffer--;
  const coyoteMax = CFG.COYOTE_FRAMES + Math.floor(assistBonus*5);
  if(p.grounded) p.coyote = coyoteMax;
  else if(p.coyote>0) p.coyote--;

  const wallCheckLeft = rectVsLevel(p.x-2, p.y, p.w, p.h, em).length>0;
  const wallCheckRight = rectVsLevel(p.x+2, p.y, p.w, p.h, em).length>0;
  p.wallSliding = false;
  if(!p.grounded && p.vy>0 && !p.crouching){
    if(wallCheckLeft){ p.wallSliding=true; p.wallDir=-1; }
    else if(wallCheckRight){ p.wallSliding=true; p.wallDir=1; }
  }

  if(p.jumpBuffer>0){
    if(p.coyote>0){
      p.vy = CFG.JUMP_VEL - (Game.upgrades.doubleJump||0)*0.5;
      p.coyote = 0; p.jumpBuffer = 0; p.grounded = false;
      p.stretch = 1;
      Audio.sfx('jump');
      for(let i=0;i<6;i++) spawnParticle(p.x+p.w/2, p.y+p.h, info.glow, {spread:2, life:18, size:2, gravity:0.15});
    } else if(p.wallSliding){
      p.vy = CFG.WALL_JUMP_Y; p.vx = -p.wallDir * CFG.WALL_JUMP_X;
      p.facing = -p.wallDir; p.wallJumpLock = CFG.WALL_JUMP_LOCK;
      p.jumpBuffer = 0; p.stretch = 0.8; Audio.sfx('walljump');
      for(let i=0;i<8;i++) spawnParticle(p.x+p.w/2 + p.wallDir*p.w/2, p.y+p.h/2, info.glow, {spread:2.5, life:20, size:2, gravity:0.1});
    } else if(em==='alegria' && !p.usedDoubleJump){
      // v13.24 — base del doble salto (puede recibir boost de combo Miedo→Alegría)
      let djVel = CFG.DOUBLE_JUMP_VEL - (Game.upgrades.doubleJump||0)*0.6;
      // COMBO MIEDO→ALEGRÍA: si la ventana de combo está abierta (acabamos
      // de soltar Miedo y aún no conectamos/rompimos), este doble salto es
      // 'connect': +30% sobre la velocidad del salto (DOUBLE_JUMP_VEL es
      // negativa → más negativa = más altura), heredando la altura de la
      // plataforma de Miedo recién revelada. comboState='connect' 1 frame.
      if(p._comboWindow > 0 && !p._comboConsumed){
        djVel = djVel * 1.30;
        p.comboState = 'connect';
        p._comboConsumed = true;
        p._comboWindow = 0;
      }
      p.vy = djVel;
      // v13.24 — arma el disparo de tomásTableau: el ápice de ESTE doble
      // salto (vy cruza negativo→positivo en el aire) pondrá
      // tomásTableau=true durante 1 frame (ver bloque tras moveY).
      p._djumpArmed = true;
      p.usedDoubleJump = true; p.jumpBuffer = 0; p.stretch = 1; Audio.sfx('djump');
      for(let i=0;i<16;i++){
        const a = (i/16)*Math.PI*2;
        Game.particles.push({x: p.x+p.w/2, y: p.y+p.h/2, vx: Math.cos(a)*2.8, vy: Math.sin(a)*2.8, color: info.glow, life:26, maxLife:26, size:2, gravity:0});
      }
    }
  }
  // v9.0 FIX: el corte de salto variable SOLO aplica a saltos iniciados por el
  // jugador. El impulso del RESORTE es externo: si se recortara (0.45 por frame
  // al no mantener la tecla), el lanzamiento moría en 4 frames — por eso el
  // resorte "no servía". Con noCut>0 el lanzamiento sube los ~6 tiles diseñados.
  if(!Controls.isPressed(p.isP2?'p2':'p1', 'jump', keys) && p.vy<0 && p.noCut<=0) p.vy *= CFG.JUMP_CUT;

  // v13.24 — COMBO MIEDO→ALEGRÍA: caducidad de la ventana. Se decrementa
  // DESPUÉS del bloque de salto (arriba), para que el 'connect' pueda
  // consumirla en el mismo frame en que se abre. Si los 8 frames expiran
  // sin conectar un doble salto de Alegría, comboState='break' durante
  // 1 frame (el módulo de audio lo lee para cortar la capa de combo).
  if(p._comboWindow > 0){
    p._comboWindow--;
    if(p._comboWindow === 0 && !p._comboConsumed){
      p.comboState = 'break';
    }
  }

  const dashCD = CFG.DASH_COOLDOWN - (Game.upgrades.cooldown||0)*4;
  if(p.dashCooldown>0) p.dashCooldown--;
  // v12 — DASH MULTIDIRECCIONAL: SHIFT + W/S = vertical; SHIFT solo = horizontal
  // Prioridad: si se pulsa dash (Ira) y se mantiene arriba/abajo, es vertical;
  // si no, conserva el dash horizontal original según p.facing.
  if(Controls.wasJustPressed(p.isP2?'p2':'p1', 'dash', justPressed) && em==='ira' && p.dashCooldown<=0 && p.dashTimer<=0){
    p.dashTimer = CFG.DASH_DURATION + (Game.upgrades.dashRange||0)*3;
    p.dashCooldown = dashCD;
    // Detectar dirección vertical: W/Up = arriba (-1), S/Down = abajo (+1)
    const upPressed = Controls.isPressed(p.isP2?'p2':'p1', 'up', keys);
    const downPressed = Controls.isPressed(p.isP2?'p2':'p1', 'down', keys);
    if(upPressed && !downPressed){
      p.dashVertical = -1;   // arriba
      p.dashDir = 0;         // sin dash horizontal
      p.vx = 0;
    } else if(downPressed && !upPressed){
      p.dashVertical = 1;    // abajo
      p.dashDir = 0;
      p.vx = 0;
    } else {
      p.dashVertical = 0;    // dash horizontal (comportamiento original)
      p.dashDir = p.facing;
    }
    p.vy = 0;   // reset vertical momentum al iniciar dash
    Audio.sfx('dash');
    for(let i=0;i<12;i++) spawnParticle(p.x+p.w/2, p.y+p.h/2, info.glow, {spread:1.5, life:18, size:2, gravity:0});
  }
  if(p.dashTimer>0){
    // v12 — DASH MULTIDIRECCIONAL: si dashVertical != 0, mover vertical; si no, horizontal
    if(p.dashVertical !== 0){
      p.vy = p.dashVertical * (CFG.DASH_SPEED + (Game.upgrades.dashRange||0)*0.8);
      p.vx = 0;   // sin movimiento horizontal durante dash vertical
    } else {
      p.vx = p.dashDir * (CFG.DASH_SPEED + (Game.upgrades.dashRange||0)*0.8);
      p.vy = 0;
    }
    p.dashTimer--;
    if(Game.time%2===0) spawnParticle(p.x+p.w/2, p.y+p.h/2, info.glow, {spread:1, life:14, size:2, gravity:0});
    // v4.0: fantasma (afterimage) para estela de velocidad
    if(Game.time%2===0){
      p.trail.push({x:p.x, y:p.y, state:'dash', frame:p.animTime, emotion:p.emotion, facing:p.facing, life:14, maxLife:14});
      if(p.trail.length > 14) p.trail.shift();
    }
  }
  // v4.0: decaimiento de fantasmas del dash
  for(let i=p.trail.length-1;i>=0;i--){ p.trail[i].life--; if(p.trail[i].life<=0) p.trail.splice(i,1); }

  // v13.22 — Biblia AAA Fase 2.4 / Checklist #6: estela de afterimage al
  // cambiar de emoción. Durante 8 frames tras un switch, deja fantasmas
  // del color de la emoción PREVIA cada 2 frames. Se renderizan en
  // 14_render.js junto al trail del dash (drawNara con g.emotion).
  // v13.23 — Auditoría AAA: el Comité (REGLAS DE SISTEMA) pide cola
  // visual de 8-12 frames. v13.22 usaba life=12 + ventana de spawn de
  // 8 → visible ~18 frames (50% sobre). ghost life bajado a 8: ventana
  // útil ~10 frames, dentro del rango. El color sigue siendo la emoción
  // previa (emotionTrailEm).
  if(p.emotionTrailTimer > 0){
    p.emotionTrailTimer--;
    if(Game.time % 2 === 0){
      p.trail.push({
        x:p.x, y:p.y, state:p.state, frame:p.animTime,
        emotion:p.emotionTrailEm, facing:p.facing,
        life:8, maxLife:8,
      });
      if(p.trail.length > 14) p.trail.shift();
    }
  }

  if(p.dashTimer<=0){
    let g = CFG.GRAVITY;
    let maxFall = CFG.MAX_FALL;
    if(em==='calma' && p.vy>0){
      maxFall = CFG.SLOW_FALL_CALMA + (Game.upgrades.slowFall||0)*0.3;
      g = 0.18 - (Game.upgrades.slowFall||0)*0.02;
      if(Game.time%4===0) spawnParticle(p.x+p.w/2, p.y+p.h, info.glow, {spread:1, life:14, size:1, gravity:0.05});
    }
    if(p.wallSliding && p.vy>0){ maxFall = CFG.WALL_SLIDE_SPEED; g = 0.3; }
    p.vy += g;
    if(p.vy > maxFall) p.vy = maxFall;
  }

  let inWind = false;
  const ptx0 = Math.floor(p.x/CFG.TILE), ptx1 = Math.floor((p.x+p.w-1)/CFG.TILE);
  const pty0 = Math.floor(p.y/CFG.TILE), pty1 = Math.floor((p.y+p.h-1)/CFG.TILE);
  for(let ty=pty0;ty<=pty1;ty++){
    for(let tx=ptx0;tx<=ptx1;tx++){
      if(tileAt(tx,ty)==='^'){
        inWind = true;
        if(Game.time%3===0) spawnParticle(tx*CFG.TILE+CFG.TILE/2, ty*CFG.TILE+CFG.TILE, '#d8e8a0', {spread:0.5, life:18, size:1, gravity:-0.1, upward:1});
      }
    }
  }
  if(inWind && em==='alegria' && p.vy > CFG.WIND_BOOST) p.vy = CFG.WIND_BOOST;

  let inSteam = false;
  for(let ty=pty0;ty<=pty1;ty++){
    for(let tx=ptx0;tx<=ptx1;tx++){
      const key = tx+','+ty;
      if(Game.steamColumns[key] && Game.steamColumns[key].active) inSteam = true;
    }
  }
  if(inSteam){
    // El vapor permite encadenar rebotes, limitado a 6 tiles desde el inicio
    // del impulso. Al abandonar la columna, una nueva caldera puede rearmarlo.
    if(p.springOriginY === null){p.springOriginY = p.y;Audio.sfx('steamLift');}
    const ceilingY = p.springOriginY - CFG.TILE*6;
    if(p.y > ceilingY && p.vy > CFG.STEAM_BOOST) p.vy = CFG.STEAM_BOOST;
    if(p.y <= ceilingY && p.vy < 0) p.vy = 0;
    if(Game.time%2===0) spawnParticle(p.x+p.w/2+(Math.random()-0.5)*16, p.y+p.h, '#e8e8f0', {spread:0.6, life:24, size:2, gravity:-0.05, upward:0.5});
  } else p.springOriginY = null;

  p.grounded = false;
  moveX(p, p.vx);
  moveY(p, p.vy);
  // v9.7 FIX CRÍTICO (animación idle/jump superpuesta): la causa
  // raíz era que `rectVsLevel` usa `p.y+p.h-1` (1px ARRIBA de los
  // pies) como borde inferior. Cuando el jugador está EXACTAMENTE
  // sobre el suelo (p.y+p.h == top de la tile del suelo), ese
  // borde cae en la fila del cuerpo, no en la del suelo → no
  // detecta colisión → grounded=false 1 frame → state='fall' al
  // siguiente frame (vy=0.55 de la gravedad) → state vuelve a
  // 'idle' al re-colisionar. Esto hacía que el personaje
  // "titilara" entre idle y fall cada 2 frames estando quieto.
  // FIX: sensor de suelo adicional. Si el jugador NO está marcado
  // como grounded tras moveY, comprobamos si hay tile sólido en la
  // fila JUSTO DEBAJO de los pies (p.y+p.h). Si lo hay, marcamos
  // grounded=true y ajustamos vy=0. Esto estabiliza el estado.
  if(!p.grounded && p.vy >= 0){
    const sensorTy = Math.floor((p.y + p.h) / CFG.TILE);  // fila justo bajo los pies
    const sensorTx0 = Math.floor(p.x / CFG.TILE);
    const sensorTx1 = Math.floor((p.x + p.w - 1) / CFG.TILE);
    for(let tx = sensorTx0; tx <= sensorTx1; tx++){
      if(isSolidAt(tx, sensorTy, p.emotion)){
        p.grounded = true;
        if(p.vy > 0) p.vy = 0;
        // Snap al suelo (corrije posibles desplazamientos mínimos)
        p.y = sensorTy * CFG.TILE - p.h;
        break;
      }
    }
  }
  // v13.24 — HIT-STOP EN ATERRIZAJES DE EMOCIÓN (Agent D):
  //   • Miedo: primer contacto con una plataforma de Miedo ('H') recién
  //     revelada. 'H' sólo es sólida con Miedo activo (08_tiles.js), así
  //     que todo aterrizaje sobre 'H' es contacto con una plataforma
  //     recién revelada. triggerHitStop(3) = 50 ms (rango 40-70, <80).
  //   (El hit-stop de romper-barrera-con-Ira vive en 08_tiles.js; no se toca.)
  if(em === 'miedo' && !wasGrounded && p.grounded){
    const fTy = Math.floor((p.y + p.h) / CFG.TILE);
    const fTx0 = Math.floor(p.x / CFG.TILE);
    const fTx1 = Math.floor((p.x + p.w - 1) / CFG.TILE);
    for(let tx = fTx0; tx <= fTx1; tx++){
      if(tileAt(tx, fTy) === 'H'){
        if(typeof triggerHitStop === 'function') triggerHitStop(3);
        break;
      }
    }
  }
  // v13.24 — p.tomásTableau (Agent D): true durante EXACTAMENTE 1 frame en
  // el pico de un salto decisivo. Dos heurísticas (ya reseteado a false al
  // inicio del frame; aquí se vuelve a poner true sólo en el disparo):
  //   (A) Ápice de un doble salto: vy cruza de negativo a positivo en el
  //       aire, justo después de un doble salto (_djumpArmed). Se descarta
  //       si está en dash (p.dashTimer>0) o ya en suelo (el ápice limpio
  //       es aéreo). El render muestra a Tomás 1 frame.
  //   (B) Fin de dash: wasDashing al inicio del frame y dashTimer<=0 ahora
  //       (fin natural o anulado por colisión en moveX/moveY).
  if(p._djumpArmed){
    if(p.grounded){
      p._djumpArmed = false;   // aterrizó antes del ápice: no hay pico limpio
    } else if(p.dashTimer <= 0 && vyBefore < 0 && p.vy >= 0){
      p.tomásTableau = true;
      p._djumpArmed = false;
    }
  }
  if(wasDashing && p.dashTimer <= 0){
    p.tomásTableau = true;
  }
  updateTileInteractions(p);   // v7.0: resortes, cristales, botones, interruptores

  // v4.0: aterrizaje con squash + polvo (intensidad según velocidad de caída)
  if(!wasGrounded && p.grounded && vyBefore > 4){
    p.squash = Math.min(1, vyBefore / 11);
    const n = Math.min(10, Math.ceil(vyBefore * 0.9));
    for(let i=0;i<n;i++){
      spawnParticle(p.x + p.w/2 + (Math.random()-0.5)*p.w*1.6, p.y + p.h,
        Math.random() < 0.5 ? info.glow : '#c9b8a0',
        {spread:1.7, life:16+Math.random()*8, size:2, gravity:0.14, upward:0.5});
    }
  }
  // v4.0: polvo al correr
  if(p.grounded && Math.abs(p.vx) > 3 && Game.time % 8 === 0){
    spawnParticle(p.x + (p.vx > 0 ? 2 : p.w - 2), p.y + p.h - 1, '#c9b8a0',
      {spread:0.8, life:14, size:1, gravity:0.05, upward:0.6});
  }
  // v4.0: chispas al deslizarse por pared
  if(p.wallSliding && Game.time % 4 === 0){
    spawnParticle(p.x + (p.wallDir > 0 ? p.w : 0), p.y + p.h*0.7, info.glow,
      {spread:0.6, life:12, size:1, gravity:0.25});
  }
  // v4.0: bufanda dinámica (sigue el movimiento con retardo — vida y fluidez)
  if(!p.scarf){
    p.scarf = [];
    for(let i=0;i<6;i++) p.scarf.push({x:p.x+p.w/2, y:p.y+9});
  }
  p.scarf[0].x = p.x + p.w/2 - p.facing*5;
  p.scarf[0].y = p.y + 9;
  for(let i=1;i<p.scarf.length;i++){
    const prev = p.scarf[i-1];
    const tx = prev.x - p.facing*2.6 - p.vx*0.9;
    const ty = prev.y + 1.6 + Math.sin(Game.time*0.18 + i*0.9)*0.9 - p.vy*0.35;
    p.scarf[i].x += (tx - p.scarf[i].x)*0.4;
    p.scarf[i].y += (ty - p.scarf[i].y)*0.4;
  }

  // v13.24 — HIT-STOP en aterrizaje suave sobre agua ('W') en Calma: el
  // posado se confirma con un hit-stop de 50 ms (3 frames, dentro del
  // rango 40-70 ms, <80). Sólo en el frame de aterrizaje (!wasGrounded) y
  // una sola vez por frame (aunque solape varios tiles 'W').
  let _waterLandedThisFrame = false;
  for(let ty=pty0;ty<=pty1;ty++){
    for(let tx=ptx0;tx<=ptx1;tx++){
      if(tileAt(tx,ty)==='W'){
        if(em==='calma'){
          p.y = ty*CFG.TILE - p.h; p.vy = 0; p.grounded = true;
          if(!wasGrounded && !_waterLandedThisFrame){
            _waterLandedThisFrame = true;
            if(typeof triggerHitStop === 'function') triggerHitStop(3);
          }
          if(Game.time%6===0) spawnParticle(p.x+p.w/2, ty*CFG.TILE, '#a8d8f0', {spread:2, life:18, size:1, gravity:0.1});
        } else {
          p.vx *= 0.85; p.vy *= 0.6;
          if(p.vy>3) p.vy = 3;
        }
      }
    }
  }

  // Resonance
  for(let ty=pty0;ty<=pty1;ty++){
    for(let tx=ptx0;tx<=ptx1;tx++){
      if(tileAt(tx,ty)==='V'){
        const key = tx+','+ty;
        if(!Game.valveState[key]) Game.valveState[key] = {heated:false, heatTime:0};
        if(em==='ira' && (p.dashTimer>0 || Math.abs(p.vx)>2)){
          if(!Game.valveState[key].heated){
            Game.valveState[key].heated = true;
            Game.valveState[key].heatTime = 240;
            Audio.sfx('resonance'); Audio.sfx('valve');
            if(!p.isP2) showToast('¡RESONANCIA!','La válvula está caliente. Cambia a CALMA (2) para invocar vapor.');
            for(let i=0;i<18;i++) spawnParticle(tx*CFG.TILE+CFG.TILE/2, ty*CFG.TILE+CFG.TILE/2, '#ffb074', {spread:3, life:30, size:2, gravity:-0.1, upward:1});
          }
        }
      }
    }
  }
  for(const key in Game.valveState){
    if(Game.valveState[key].heated){
      Game.valveState[key].heatTime--;
      if(Game.valveState[key].heatTime<=0) Game.valveState[key].heated = false;
      const [vx,vy] = key.split(',').map(Number);
      const heatedNow = (em==='calma' && Game.valveState[key].heated);
      for(let i=1;i<=5;i++){
        const steamKey = (vx)+','+(vy-i);
        if(!Game.steamColumns[steamKey]) Game.steamColumns[steamKey] = {active:false, time:0};
        if(heatedNow){
          Game.steamColumns[steamKey].active = true;
          Game.steamColumns[steamKey].time = 60;
          if(Game.time%6===0) Audio.sfx('steam');
        } else {
          if(Game.steamColumns[steamKey].time>0) Game.steamColumns[steamKey].time--;
          else Game.steamColumns[steamKey].active = false;
        }
      }
    }
  }

  for(let ty=pty0;ty<=pty1;ty++){
    for(let tx=ptx0;tx<=ptx1;tx++){
      if(tileAt(tx,ty)==='X'){ damagePlayer(p, 99); return; }
    }
  }

  // Fragments
  for(const f of Game.fragments){
    if(f.collected) continue;
    if(Math.abs(p.x+p.w/2 - f.x) < 22 && Math.abs(p.y+p.h/2 - f.y) < 22){
      f.collected = true;
      Game.fragmentsCollected++;
      Game.stats.fragments++;
      Game.totalFragments++;
      // v7.0: logro por llegar a 100 fragmentos totales
      if(Game.totalFragments === 100) unlockAchievement('fragmento100');
      p.fragmentsCollected++;
      if(!p.isP2) document.getElementById('fragCount').textContent = Game.fragmentsCollected;
      else document.getElementById('p2Frag').textContent = 'FRAGMENTOS: ' + p.fragmentsCollected;
      Audio.sfx('fragment');
      Game.rebuildEffect = 60;
      Audio.sfx('rebuild');
      for(let i=0;i<32;i++){
        const a = (i/32)*Math.PI*2;
        Game.particles.push({x:p.x+p.w/2, y:p.y+p.h/2, vx:Math.cos(a)*4, vy:Math.sin(a)*4, color: i%2===0?'#e89a5a':'#f4e8d0', life:50, maxLife:50, size:2, gravity:0});
      }
      for(let i=0;i<24;i++){
        const a = (i/24)*Math.PI*2;
        Game.particles.push({x:p.x+p.w/2, y:p.y+p.h/2, vx:Math.cos(a)*6, vy:Math.sin(a)*6, color:'#ffc890', life:36, maxLife:36, size:3, gravity:0});
      }
      // Otorgar estrellas corazón (puntos de memoria)
      Game.memoryPoints += 5;
      updateHeartStarsHUD(true);
      // v13.21 — Texto flotante "+1" sobre el jugador al recoger.
      if(typeof spawnFloatingText === 'function'){
        spawnFloatingText(p.x + p.w/2, p.y - 4, '+1', '#ffd27a',
          {vy:-0.5, life:32, size:10, weight:'bold'});
      }
      // Logros
      if(Game.stats.fragments === 1) unlockAchievement('first_fragment');
      if(!p.isP2) showToast('FRAGMENTO RECUPERADO', Game.fragmentsCollected >= Game.fragmentsTotal ? 'Has recuperado el último fragmento. La puerta se abre.' : 'Un fragmento de memoria vuelve a ti. Nara se reconstruye.');
      // Desbloquear accesorios cada 10 fragmentos
      if(Game.totalFragments % 10 === 0){
        unlockRandomAccessory();
      }
      saveGame();
    }
  }

  // Reliquias narrativas opcionales: no reemplazan fragmentos ni bloquean
  // la puerta. Su colección persistente puede abrir variaciones del cierre.
  for(const r of (Game.keepsakes||[])){
    if(r.collected)continue;
    if(Math.abs(p.x+p.w/2-r.x)<24&&Math.abs(p.y+p.h/2-r.y)<26){
      r.collected=true;
      if(!Game.keepsakesFound.includes(r.key))Game.keepsakesFound.push(r.key);
      Game.memoryPoints+=12;
      updateHeartStarsHUD(true);
      Audio.sfx('fragment');
      for(let i=0;i<10;i++)spawnParticle(r.x,r.y,'#cbb783',{spread:1.4,life:24,size:2,gravity:-0.02});
      if(!p.isP2)showToast('RECUERDO GUARDADO',Game.currentLevel.keepsakeText||'Un objeto pequeño vuelve a encontrar su lugar.');
      saveGame();
    }
  }

  // Checkpoints
  // v9.3 — Al activar un checkpoint, se actualizan AMBOS jugadores en
  // co-op (no solo el que lo toca). Así P2 no se queda con el spawn
  // inicial mientras P1 avanza. El flag `c.activated` ya era compartido
  // (vive en Game.checkpoints), pero las coordenadas no lo eran.
  for(const c of Game.checkpoints){
    if(!c.activated && Math.abs(p.x+p.w/2 - c.x)<30 && Math.abs(p.y+p.h/2 - c.y)<40){
      c.activated = true;
      const playersToUpdate = Game.coopMode ? [Player, Player2] : [p];
      for(const target of playersToUpdate){
        target.respawnX = c.x - target.w/2;
        target.respawnY = c.y - target.h;
      }
      Audio.sfx('checkpoint');
      for(let i=0;i<12;i++) spawnParticle(c.x, c.y, '#e89a5a', {spread:2, life:24, size:2, gravity:-0.05, upward:0.5});
    }
  }

  // Echoes (enemigos) — v6.0: cada criatura se mueve según su modo.
  //  - 'fly'    : mismo balanceo senoidal de siempre (no rompe el diseño)
  //  - 'ground' : patrulla horizontal pegada al suelo, girando al llegar
  //               al extremo de su rango (los sprites miran a la IZQUIERDA)
  for(const e of Game.echoes){
    if(!e.alive) continue;

    // v13.27 — Reactividad emocional: aplicar modificadores según emoción de Nara
    const def = SPECIES[e.variant];
    if(def && typeof applyEmotionalReactivity === 'function'){
      applyEmotionalReactivity(e, def);
    }

    const emotionalSpeedMul = (typeof getEmotionalSpeedMul === 'function') ? getEmotionalSpeedMul(e) : 1.0;
    e.phase += 0.025 * (e.speedMul || 1) * emotionalSpeedMul * DIFFICULTY[Game.difficulty].enemySpeed;
    if(e.mode === 'ground'){
      e.x = e.baseX + Math.sin(e.phase) * e.range;
      // cos>0 = alejándose hacia la derecha -> mira a la derecha
      e.dir = Math.cos(e.phase) >= 0 ? 1 : -1;
      e.y = e.baseY;   // anclado a la superficie (se fijó al cargar el nivel)
    } else {
      e.x = e.baseX + Math.sin(e.phase)*e.range;
      e.y = e.baseY + Math.cos(e.phase*0.7)*16;
      e.dir = Math.cos(e.phase) >= 0 ? 1 : -1;
    }
    // Caja de daño JUSTA por criatura (hitW/hitH); el 'eco' fantasma
    // conserva la zona 44x44 de la v5.
    const hw = (e.hitW || 44) / 2, hh = (e.hitH || 44) / 2;
    if(Math.abs(p.x+p.w/2 - e.x) < hw && Math.abs(p.y+p.h/2 - e.y) < hh){
      if(p.dashTimer>0 && p.emotion==='ira'){
        // v13.27 — Registrar encuentro y derrota en el Bestiario
        if(typeof Bestiary !== 'undefined'){
          Bestiary.registerEncounter(e.variant);
          Bestiary.registerDefeat(e.variant);
        }
        e.alive = false;
        // v7.0: contador de bajas con dash (logro 'cazador' a las 30)
        Game.stats.dashKills = (Game.stats.dashKills||0) + 1;
        if(Game.stats.dashKills === 30) unlockAchievement('cazador');
        Audio.sfx('enemyDeath');
        if(typeof triggerHitStop === 'function') triggerHitStop(2);
        if(typeof triggerImpactRing === 'function') triggerImpactRing(e.x, e.y, info.glow, {r0:6, r1:30, life:14});
        triggerDamageShake(3.5);
        registerCombatComboHit(p, 4, e.x, e.y);
        for(let i=0;i<24;i++){
          const a = (i/24)*Math.PI*2;
          Game.particles.push({x:e.x, y:e.y, vx:Math.cos(a)*3, vy:Math.sin(a)*3, color:'#6b5b95', life:32, maxLife:32, size:2, gravity:0.05});
        }
      } else { damagePlayer(p, 1); return; }
    }
  }

  if(Game.currentLevel.isBoss) updateBoss();

  if(p.x < 0) p.x = 0;
  const wW = Game.currentLevel.data[0].length * CFG.TILE;
  if(p.x + p.w > wW) p.x = wW - p.w;
  if(p.y > Game.currentLevel.data.length * CFG.TILE + 100) damagePlayer(p, 99);

  // Exit door
  // v7.0: al tocar la puerta abierta NO se corta el nivel de golpe — se lanza
  // la secuencia de salida animada (caminar → abrir → absorber → fundido).
  // v9.2: en co-op AMBOS jugadores deben estar cerca de la puerta (a menos
  // que el otro esté muerto). Si el otro jugador está vivo pero lejos, se
  // avisa: "Espera a tu compañero".
  for(let y=0;y<Game.currentLevel.data.length;y++){
    for(let x=0;x<Game.currentLevel.data[y].length;x++){
      if(Game.currentLevel.data[y][x]==='D'){
        const dx = x*CFG.TILE+CFG.TILE/2, dy = y*CFG.TILE+CFG.TILE/2;
        if(Math.abs(p.x+p.w/2 - dx)<24 && Math.abs(p.y+p.h/2 - dy)<30){
          if(Game.fragmentsCollected >= Game.fragmentsTotal){
            // En co-op: verificar si el otro jugador también está cerca o muerto
            if(Game.coopMode && !p.isP2){
              const other = Player2;
              if(!other.dead && other.active){
                const otherDist = Math.abs(other.x - dx);
                if(otherDist > 80){
                  // El compañero está lejos: avisar, no salir
                  if(Game.time%90===0){
                    showToast('ESPERA A TU COMPAÑERO', 'Ambos deben estar cerca de la puerta.');
                  }
                  // Continuar al siguiente iterador sin disparar salida
                  continue;
                }
              }
            }
            startExitSequence(p);
            return;
          } else if(Game.time%90===0 && !p.isP2){
            showToast('PUERTA CERRADA','Necesitas los '+Game.fragmentsTotal+' fragmentos.');
          }
        }
      }
    }
  }

  p.animTime++;
  if(p.hurtTimer > 0) p.hurtTimer--;
  if(p.noCut > 0) p.noCut--;
  // v4.0: acumulador del ciclo de carrera (los pasos siguen la velocidad real)
  if(p.grounded && Math.abs(p.vx) > 0.4) p.runCycle += Math.abs(p.vx)*0.55;
  // v4.0: decaimiento de squash/stretch
  p.squash *= 0.82; p.stretch *= 0.86;
  if(p.squash < 0.02) p.squash = 0;
  if(p.stretch < 0.02) p.stretch = 0;
  if(p.dashTimer>0) p.state='dash';
  else if(p.hurtTimer>0) p.state='hurt';   // v9.0: sprite herido al recibir daño
  else if(p.interacting) p.state='interact';
  else if(p.crouching) p.state='crouch';
  else if(p.lookingUp) p.state='lookup';
  else if(!p.grounded) p.state = p.vy<0 ? (p.usedDoubleJump ? 'djump' : 'jump') : (p.wallSliding?'wall':'fall');
  else if(Math.abs(p.vx)>2.2) p.state='run';
  else if(Math.abs(p.vx)>0.4) p.state='walk';
  else p.state='idle';

  if(p.emotionBlend < 1) p.emotionBlend += 0.06;
  if(p.hitFlash>0) p.hitFlash--;
  if(p.invuln>0) p.invuln--;
  updateCombatCombo(p);
}

// Activa un efecto visual de 'hit flash' (cambio temporal de color) acorde a la paleta de EMO-SHIFT.
function triggerHitFlash(p, color, duration, secondaryColor){
  if(!p) return;
  p.hitFlash = Math.max(p.hitFlash || 0, duration || 10);
  p.hitFlashColor = color || '#fff5dc';
  p.hitFlashSecondaryColor = secondaryColor || color || '#d67e67';
}

// Activa vibración háptica en dispositivos móviles vía browser Vibration API.
function triggerHaptic(kindOrPattern){
  if(typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return false;
  const presets = {
    damage: [45, 25, 70],
    fatal: [90, 35, 110],
    shield: [28],
    revive: [25, 20, 40],
    crit: [24, 18, 42],
    hit: [16],
  };
  const pattern = (typeof kindOrPattern === 'string') ? (presets[kindOrPattern] || presets.hit) : kindOrPattern;
  if(!pattern) return false;
  try {
    return navigator.vibrate(pattern) !== false;
  } catch(e){
    return false;
  }
}

// Aplica sacudida de cámara proporcional al slider 'shakeAmount' de js/21_options.js (0% = sin sacudida).
function triggerDamageShake(baseIntensity){
  if(typeof Game === 'undefined' || !Game.camera) return 0;
  const raw = (Game.settings && Game.settings.shakeAmount != null) ? Number(Game.settings.shakeAmount) : 0.8;
  const shakeMul = Math.max(0, Math.min(1.5, isNaN(raw) ? 0.8 : raw));
  if(shakeMul <= 0){
    Game.camera.shake = 0;
    return 0;
  }
  const scaled = Math.min(24, (Number(baseIntensity) || 7.5) * shakeMul);
  Game.camera.shake = Math.max(Game.camera.shake || 0, scaled);
  return Game.camera.shake;
}

// Multiplicador de 'estrellas corazón' al encadenar ataques contra enemigos.
function getComboMultiplier(count){
  if(count >= 8) return 3;
  if(count >= 5) return 2.5;
  if(count >= 3) return 2;
  if(count >= 2) return 1.5;
  return 1;
}

function updateHeartStarsHUD(pulsed){
  const el = document.getElementById('heartStarsVal');
  if(!el) return;
  const val = String(Math.max(0, Math.floor((typeof Game !== 'undefined' && Game.memoryPoints) || 0)));
  if(el.textContent !== val) el.textContent = val;
  const wrap = document.getElementById('heartStarsHud');
  if(wrap && pulsed){
    wrap.classList.remove('star-pulse');
    void wrap.offsetWidth;
    wrap.classList.add('star-pulse');
  }
}

function updateComboHUD(){
  const box = document.getElementById('comboHud');
  if(!box) return;
  const active = Player.attackCombo > 0 && Player.attackComboTimer > 0 && Game.state === 'playing';
  box.style.display = active ? 'flex' : 'none';
  box.classList.toggle('active', active);
  if(!active) return;
  const multEl = document.getElementById('comboMultVal');
  const hitsEl = document.getElementById('comboHitsVal');
  const fillEl = document.getElementById('comboMeterFill');
  const multText = '×' + Player.attackComboMult;
  const hitsText = Player.attackCombo + (Player.attackCombo === 1 ? ' GOLPE' : ' GOLPES');
  if(multEl && multEl.textContent !== multText) multEl.textContent = multText;
  if(hitsEl && hitsEl.textContent !== hitsText) hitsEl.textContent = hitsText;
  if(fillEl){
    const ratio = Math.max(0, Math.min(1, Player.attackComboTimer / Math.max(1, Player.attackComboMaxTime || 240)));
    fillEl.style.width = (ratio * 100).toFixed(1) + '%';
  }
  box.dataset.tier = Player.attackComboMult >= 2.5 ? 'high' : (Player.attackComboMult >= 1.5 ? 'mid' : 'low');
}

function registerCombatComboHit(p, baseStars, x, y, opts){
  const target = (p && !p.isP2) ? p : Player;
  target.attackCombo = (target.attackCombo || 0) + 1;
  target.attackComboMaxTime = 240;
  target.attackComboTimer = target.attackComboMaxTime;
  target.attackComboMult = getComboMultiplier(target.attackCombo);
  const base = Math.max(1, Number(baseStars) || 4);
  const isCritical = !!(opts && opts.critical) || target.attackComboMult >= 2 || base >= 6;
  const stars = Math.max(1, Math.round(base * target.attackComboMult));
  Game.memoryPoints = (Game.memoryPoints || 0) + stars;
  target.attackComboEarned = (target.attackComboEarned || 0) + stars;

  if(typeof spawnFloatingText === 'function'){
    const fx = (x != null ? x : target.x + target.w / 2);
    const fy = (y != null ? y : target.y) - 8;
    const label = target.attackComboMult > 1 ? `+${stars}★ ×${target.attackComboMult}` : `+${stars}★`;
    spawnFloatingText(fx, fy, label, target.attackComboMult >= 2 ? '#f3d27a' : '#e6cfa0',
      { vy: -0.65, life: 36, size: target.attackComboMult >= 2 ? 11 : 10, weight: 'bold' });
  }
  Audio.sfx('comboHit', target.attackComboMult);
  triggerHaptic(isCritical ? 'crit' : 'hit');
  updateHeartStarsHUD(true);
  updateComboHUD();
  saveGame();
  return stars;
}

function updateCombatCombo(p){
  if(!p || p.isP2) return;
  if(p.attackCombo > 0 && p.attackComboTimer > 0){
    p.attackComboTimer--;
    if(p.attackComboTimer <= 0){
      if(p.attackCombo >= 2 && typeof Audio !== 'undefined') Audio.sfx('comboFade');
      p.attackCombo = 0;
      p.attackComboTimer = 0;
      p.attackComboMult = 1;
      p.attackComboEarned = 0;
    }
    updateComboHUD();
  }
}

// Aplica daño al jugador con invulnerabilidad temporal, 'hit flash' de color y sacudida de cámara.
// Si el daño es >=99 (pinchos/abismo) mata directamente.
// v9.6 — Shop: si el jugador tiene un ESCUDO en el inventario,
// absorbe el golpe (consume 1 escudo, no recibe daño).
function damagePlayer(p, dmg){
  if(p.dead || p.invuln>0) return;
  // v9.6 — Escudo: absorbe 1 golpe y se consume
  if(dmg < 99 && (Game.inventory.shield || 0) > 0){
    Game.inventory.shield--;
    saveGame();
    Audio.sfx('switch');
    triggerHitFlash(p, '#9ee8ea', 8);
    triggerHaptic('shield');
    p.invuln = 30;
    triggerDamageShake(4);
    if(typeof triggerImpactRing === 'function') triggerImpactRing(p.x+p.w/2, p.y+p.h/2, '#9ee8ea', {r0:6, r1:32, life:16, essential:true});
    showToast('ESCUDO ABSORBIDO', 'Quedan ' + Game.inventory.shield + ' escudo(s).');
    for(let i=0;i<16;i++) spawnParticle(p.x+p.w/2, p.y+p.h/2, '#37ebf3',
      {spread: 2.5, life: 22, size: 2, gravity: 0, skipReduceFx: true});
    return;
  }
  if(dmg >= 99){ killPlayer(p); return; }
  p.hp -= dmg;
  triggerHitFlash(p, '#fff5dc', 10, '#d67e67');
  triggerHaptic('damage');
  p.invuln = 40;
  p.hurtTimer = 20;   // v9.0: pose herida visible ~0.33s
  if(!p.isP2 && p.attackCombo > 0){
    p.attackComboTimer = Math.floor(p.attackComboTimer * 0.5);
    updateComboHUD();
  }
  // v13.21 — Game feel: hit-stop breve, viñeta roja, knockback y
  // texto flotante de daño. Sólo en single-player y co-op local
  // (no en cinemáticas/jefes intro).
  if(Game.state === 'playing'){
    if(typeof triggerHitStop === 'function')        triggerHitStop(4);
    if(typeof triggerDamageVignette === 'function') triggerDamageVignette(20);
    if(typeof triggerImpactRing === 'function'){
      triggerImpactRing(p.x + p.w/2, p.y + p.h/2, '#ff8e6e', {r0:5, r1:30, life:16, essential:true});
    }
    if(typeof spawnFloatingText === 'function'){
      spawnFloatingText(p.x + p.w/2, p.y - 6, '-' + dmg, '#ff6a4a',
        {vy:-0.6, life:34, size:11, weight:'bold'});
    }
    if(typeof applyDamageKnockback === 'function'){
      let fromX = null;
      if(typeof Boss !== 'undefined' && Boss && Boss.alive && Boss.x != null){
        fromX = Boss.x + (Boss.w ? Boss.w/2 : 0);
      }
      applyDamageKnockback(p, fromX);
    }
  }
  // v7.0: contador para el logro 'impecable' (vencer a un jefe sin recibir daño)
  if(Game.currentLevel && Game.currentLevel.isBoss && Boss && Boss.alive) Game.stats.bossHits = (Game.stats.bossHits||0) + 1;
  Audio.sfx('hurt');
  triggerDamageShake(6 + Math.min(3, dmg) * 1.5);
  if(typeof spawnImpactFlashBurst === 'function'){
    spawnImpactFlashBurst(p.x + p.w/2, p.y + p.h/2, '#e26c4c', 14);
  } else {
    for(let i=0;i<12;i++) spawnParticle(p.x+p.w/2, p.y+p.h/2, '#d2492a', {spread:3, life:24, size:2, gravity:0.1});
  }
  if(!p.isP2 && typeof updateHpBar === 'function') updateHpBar();
  if(p.hp <= 0) killPlayer(p);
}

// Muerte del jugador: explosión de partículas, estadísticas y programación del game over (inmediato en individual; si AMBOS mueren en co-op).
// v9.6 — Shop: si el jugador tiene VIDA EXTRA en el inventario,
// se consume 1 y reaparece en el sitio con vida plena (sin morir de verdad).
function killPlayer(p){
  if(p.dead) return;
  // v9.6 — Vida extra: consume 1 y revive en sitio
  if((Game.inventory.extra_life || 0) > 0){
    Game.inventory.extra_life--;
    saveGame();
    Audio.sfx('rebuild');
    showToast('VIDA EXTRA', 'Una vida extra te ha salvado.');
    // Revive en sitio con vida plena
    p.hp = p.maxHp;
    p.invuln = 60;
    triggerHitFlash(p, '#a8d888', 10);
    triggerHaptic('revive');
    if(typeof triggerImpactRing === 'function') triggerImpactRing(p.x+p.w/2, p.y+p.h/2, '#7fa650', {r0:8, r1:40, life:18, essential:true});
    // Partículas verdes curativas
    for(let i=0;i<28;i++) spawnParticle(p.x+p.w/2, p.y+p.h/2, '#7fa650',
      {spread: 3.5, life: 32, size: 2, gravity: -0.05, upward: 1, skipReduceFx: true});
    if(!p.isP2 && typeof updateHpBar === 'function') updateHpBar();
    return;
  }
  p.dead = true;
  // v13.22 — Biblia AAA Fase 1.5: respawn < 400ms. 24 frames a 60fps
  // = 400ms exactos. scheduleScreen(showGameOver,1200) sigue siendo la
  // red de seguridad, pero el jugador reaparece en el checkpoint antes.
  p.deathTimer = 24;
  p.levelDeaths++;
  Game.stats.deaths++;
  // v7.0: logro de perseverancia (20 caídas y sigues intentando)
  if(Game.stats.deaths === 20) unlockAchievement('perseverante');
  Audio.sfx('death');
  triggerHitFlash(p, '#d67e67', 12, '#fff5dc');
  if(typeof triggerDamageVignette === 'function') triggerDamageVignette(24);
  triggerHaptic('fatal');
  for(let i=0;i<28;i++){
    const a = (i/28)*Math.PI*2;
    Game.particles.push({x:p.x+p.w/2, y:p.y+p.h/2, vx:Math.cos(a)*3.5, vy:Math.sin(a)*3.5, color: EMOTION_INFO[p.emotion].glow, life:36, maxLife:36, size:2, gravity:0.08});
  }
  triggerDamageShake(10);

  // v9.3 — REGLA CO-OP (auditoría):
  //   • Si SOLO uno muere: el caído reaparece cerca del compañero
  //     vivo (si hay sitio seguro) o en el último checkpoint.
  //   • Si AMBOS mueren en la misma secuencia: se activa
  //     `coopWipe`. Los dos reaparecen en el checkpoint compartido.
  //     NO se muestra Game Over (la regla co-op es volver al CP).
  //   • Single-player: Game Over tras 1.2s (sin cambios).
  if(Game.coopMode){
    if(Player.dead && Player2.dead){
      Game.coopWipe = true;
      // Programa reaparición conjunta en el checkpoint (no Game Over)
      scheduleScreen(() => {
        if(Player.dead) respawnPlayer(Player);
        if(Player2.dead) respawnPlayer(Player2);
      }, 1200);
    } else {
      // Uno sigue vivo: el muerto reaparece tras 1.2s (cerca del
      // compañero o en el checkpoint si no hay sitio seguro).
      scheduleScreen(() => { if(p.dead) respawnPlayer(p); }, 1200);
    }
  } else {
    // Single player: game over after death timer
    scheduleScreen(() => {
      if(p.dead) showGameOver();
    }, 1200);
  }
}

// v9.3 — Helpers para encontrar una posición segura de respawn cerca
// del compañero vivo. Simétricos: no dependen de quién sea P1 o P2.
// Devuelven null si no hay sitio → el caller cae al checkpoint.
function overlapsRect(ax, ay, aw, ah, bx, by, bw, bh){
  return ax < bx + bw && ax + aw > bx &&
         ay < by + bh && ay + ah > by;
}

function isHazardAtRect(x, y, w, h){
  const tx0 = Math.floor(x / CFG.TILE);
  const tx1 = Math.floor((x + w - 1) / CFG.TILE);
  const ty0 = Math.floor(y / CFG.TILE);
  const ty1 = Math.floor((y + h - 1) / CFG.TILE);
  for(let ty = ty0; ty <= ty1; ty++){
    for(let tx = tx0; tx <= tx1; tx++){
      if(tileAt(tx, ty) === 'X') return true;
    }
  }
  return false;
}

function findRespawnNearPartner(p, other){
  if(!Game.currentLevel || !other || other.dead || !other.active) return null;
  const mapWidth = Game.currentLevel.data[0].length * CFG.TILE;
  const gap = 6;
  const candidates = [
    // 1) Los dos lados del compañero, a su misma altura.
    { x: other.x - p.w - gap, y: other.y },
    { x: other.x + other.w + gap, y: other.y },
    // 2) Una plataforma un poco más arriba.
    { x: other.x - p.w - gap, y: other.y - CFG.TILE },
    { x: other.x + other.w + gap, y: other.y - CFG.TILE },
  ];
  for(const pos of candidates){
    const { x, y } = pos;
    if(x < 0 || x + p.w > mapWidth || y < 0) continue;
    if(rectVsLevel(x, y, p.w, p.h, p.emotion).length > 0) continue;
    // Exige suelo bajo los pies para no reaparecer en el aire.
    if(rectVsLevel(x, y + 1, p.w, p.h, p.emotion).length === 0) continue;
    if(isHazardAtRect(x, y, p.w, p.h)) continue;
    if(overlapsRect(x, y, p.w, p.h,
                    other.x, other.y, other.w, other.h)) continue;
    return { x, y };
  }
  return null;
}

// Reaparece en el último punto de control con vida completa y breve invulnerabilidad.
// v9.3 — Versión co-op: si solo uno murió y el compañero sigue vivo
// (y no hay `coopWipe`), intenta reaparecer CERCA del compañero (a su
// lado o un tile arriba) para no quedarse atrás. Si ambos cayeron o no
// hay sitio seguro, usa el checkpoint compartido. Conserva el reseteo
// completo del estado temporal de v9.2 (sin velocidades residuales).
//
// v9.3b — BUGFIX: si ambos mueren (coopWipe), el callback programa
// respawnPlayer(Player) y respawnPlayer(Player2) en secuencia. El
// primero revive en el checkpoint; el segundo revive JUSTO ENCIMA
// del primero (mismas coordenadas) porque su checkpoint es el mismo.
// Solución: si el compañero está vivo Y en las mismas coordenadas de
// checkpoint, aplica la misma lógica de "findRespawnNearPartner" para
// separarse. Esto cubre el caso de coopWipe.
function respawnPlayer(p){
  let spawnX = p.respawnX;
  let spawnY = p.respawnY;

  if(Game.coopMode){
    const other = p.isP2 ? Player : Player2;
    // Si el compañero sigue vivo (sea coopWipe o no), intenta
    // reaparecer cerca suyo para no quedar encima.
    if(other.active && !other.dead){
      const partnerSpot = findRespawnNearPartner(p, other);
      if(partnerSpot){
        spawnX = partnerSpot.x;
        spawnY = partnerSpot.y;
      }
    }
  }

  // Conservar lo permanente: emoción (la elige el jugador), accesorios,
  // fragmentsCollected (NO se reinicia: el contador del nivel sigue).
  // Resetear TODO lo demás:
  p.x = spawnX; p.y = spawnY;
  p.vx = 0; p.vy = 0;
  p.grounded = false;
  p.coyote = 0; p.jumpBuffer = 0;
  p.dashTimer = 0; p.dashCooldown = 0;
  p.dashDir = 0; p.dashVertical = 0;
  p.wallSliding = false; p.wallDir = 0; p.wallJumpLock = 0;
  p.usedDoubleJump = false;
  p.crouching = false; p.lookingUp = false;
  p.interacting = false; p.interactCooldown = 0;
  p.hitFlash = 6; p.invuln = 30; p.hurtTimer = 0; p.noCut = 0;
  p.dead = false; p.deathTimer = 0;
  p.runCycle = 0; p.squash = 0; p.stretch = 0; p.crouchFrame = 0;
  p.trail = []; p.scarf = null;
  // v13.22 — reset de la estela de cambio de emoción al reaparecer
  p.emotionTrailTimer = 0; p.emotionTrailEm = null;
  p.emotionPulseTimer = 0;
  // v13.24 — reset de campos compartidos de game feel al reaparecer (Agent D)
  p.fearReleaseTimer = 0;
  p.comboState = 'none';
  p.tomásTableau = false;
  p._comboWindow = 0; p._comboConsumed = false; p._djumpArmed = false;
  p.attackCombo = 0; p.attackComboTimer = 0; p.attackComboMaxTime = 240; p.attackComboMult = 1; p.attackComboEarned = 0;
  if(!p.isP2 && typeof updateComboHUD === 'function') updateComboHUD();
  // Mantener hitbox en modo de pie (por si murió agachado)
  p.h = CFG.STAND_H;
  // Emoción: NO se resetea (el jugador la elige)
  p.emotionBlend = 1;
  p.animTime = 0;
  p.state = 'idle';
  // Vida: recupera al máximo
  p.hp = p.maxHp;

  // Limpia el flag de caída total solo cuando AMBOS están vivos.
  if(Game.coopMode && Game.coopWipe && !Player.dead && !Player2.dead){
    Game.coopWipe = false;
  }
}

// Cambia la emoción activa del jugador: actualiza mezcla visual, música (solo P1), UI y partículas. La ALEGRÍA restaura el doble salto.
// v13.15 — Sistema de desbloqueo por capítulo:
//   Cap 1 (world 1) → IRA disponible
//   Cap 2 (world 2) → TRISTEZA (antes 'calma') desbloqueada
//   Cap 3 (world 3) → MIEDO desbloqueado
//   Cap 4 (world 4) → ALEGRÍA desbloqueada
// Las emociones no desbloqueadas aún no se pueden activar.
function switchEmotion(p, em){
  if(p.emotion === em) return;
  // v13.15 — Verificar desbloqueo
  if(!isEmotionUnlocked(em)){
    // Feedback sutil: toast solo si el jugador intenta activarla
    if(!p.isP2 && typeof showToast === 'function'){
      const labels = {tristeza:'TRISTEZA', miedo:'MIEDO', alegria:'ALEGRÍA', ira:'IRA'};
      showToast('AÚN NO', (labels[em]||em) + ' se desbloquea más adelante en la historia.');
    }
    Audio.sfx('menuBack');  // sonido de "no disponible"
    return;
  }
  p.prevEmotion = p.emotion;
  p.emotion = em;
  p.emotionBlend = 0;
  p.emotionPulseTimer = 42;
  // v13.22 — Biblia AAA Fase 2.4 / Checklist #6: activa la estela de
  // afterimage de 8 frames en el color de la emoción PREVIA. El bucle
  // de updatePlayer consume emotionTrailTimer y genera los fantasmas.
  p.emotionTrailTimer = 8;
  p.emotionTrailEm = p.prevEmotion;
  // v13.24 — p.fearReleaseTimer + ventana de combo Miedo→Alegría (Agent D).
  // Al cambiar DESDE Miedo (prevEmotion ya quedó como la emoción anterior),
  // arranca el contador de 24 frames y abre una ventana de combo de 8
  // frames: si Alegría se activa dentro de esa ventana Y ocurre un doble
  // salto, es 'connect' (boost +30%); si expira sin conectar, 'break'.
  if(p.prevEmotion === 'miedo'){
    p.fearReleaseTimer = 24;
    p._comboWindow = 8;
    p._comboConsumed = false;
  }
  Audio.sfx('switch');
  if(!p.isP2){
    Audio.setActiveEmotion(em);
    document.querySelectorAll('.emotion-slot').forEach(el=>{
      el.classList.toggle('active', el.dataset.em === em);
    });
  }
  if(em==='alegria') p.usedDoubleJump = false;
  for(let i=0;i<16;i++) spawnParticle(p.x+p.w/2, p.y+p.h/2, EMOTION_INFO[em].glow, {spread:3.5, life:30, size:2, gravity:0});
}

// v13.15 — ¿Está desbloqueada una emoción según el progreso?
// El desbloqueo se basa en el capítulo (world) máximo alcanzado:
//   world 1 → IRA
//   world 2 → + TRISTEZA (calma)
//   world 3 → + MIEDO
//   world 4 → + ALEGRÍA
function getMaxChapterReached(){
  // Calcular el world más alto entre niveles completados
  let maxWorld = 1;
  for(const key of Game.completedLevels || []){
    const lvl = LEVELS[key];
    if(lvl && lvl.world && lvl.world > maxWorld) maxWorld = lvl.world;
  }
  // Si está jugando un nivel, también cuenta
  if(Game.currentLevel && Game.currentLevel.world){
    if(Game.currentLevel.world > maxWorld) maxWorld = Game.currentLevel.world;
  }
  return maxWorld;
}
function isEmotionUnlocked(em){
  const ch = getMaxChapterReached();
  // Cap 1 = Ira; Cap 2 = Tristeza (calma); Cap 3 = Miedo; Cap 4 = Alegría
  if(em === 'ira') return true;       // siempre
  if(em === 'calma' || em === 'tristeza') return ch >= 2;
  if(em === 'miedo') return ch >= 3;
  if(em === 'alegria') return ch >= 4;
  return true;  // emociones desconocidas: permitir (no bloquear)
}
// Desbloquea emociones al completar el primer nivel de un capítulo nuevo
function checkEmotionUnlockOnLevelComplete(levelKey){
  const lvl = LEVELS[levelKey];
  if(!lvl || !lvl.world) return;
  const before = getMaxChapterReached();
  // Simular completar y ver si sube el capítulo
  // (ya se agregó a completedLevels antes de llamar esta fn)
  const after = getMaxChapterReached();
  if(after > before){
    // Subió de capítulo: desbloquear emoción correspondiente
    let unlocked = null;
    if(after === 2) unlocked = 'TRISTEZA';
    else if(after === 3) unlocked = 'MIEDO';
    else if(after === 4) unlocked = 'ALEGRÍA';
    if(unlocked && typeof showToast === 'function'){
      showToast('NUEVA EMOCIÓN', 'Has desbloqueado: ' + unlocked, true);
      Audio.sfx('achievement');
    }
  }
}


// v13.15 — Actualiza la apariencia visual del HUD según las emociones
// desbloqueadas. Las bloqueadas se atenúan y muestran un candado.
function updateEmotionLocksUI(){
  const slots = document.querySelectorAll('.emotion-slot');
  slots.forEach(el => {
    const em = el.dataset.em;
    // 'calma' = tristeza en la historia nueva
    const checkEm = (em === 'calma') ? 'calma' : em;
    const unlocked = isEmotionUnlocked(checkEm);
    el.classList.toggle('locked', !unlocked);
    if(!unlocked){
      // Añadir indicador de candado si no existe
      if(!el.querySelector('.em-lock')){
        const lock = document.createElement('span');
        lock.className = 'em-lock';
        lock.innerHTML = '<svg viewBox=\'0 0 10 10\' width=\'10\' height=\'10\'><rect x=\'2\' y=\'4\' width=\'6\' height=\'5\' fill=\'#7b8188\'/><rect x=\'3\' y=\'2\' width=\'4\' height=\'3\' fill=\'none\' stroke=\'#7b8188\' stroke-width=\'1\'/></svg>';
        lock.style.cssText = 'position:absolute;top:-2px;right:-2px;font-size:10px;opacity:0.85;pointer-events:none;';
        el.appendChild(lock);
      }
    } else {
      const lock = el.querySelector('.em-lock');
      if(lock) lock.remove();
    }
  });
}
