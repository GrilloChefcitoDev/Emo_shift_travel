/* ============================================================
   EMO-SHIFT TRAVEL — MÓDULO 47: SISTEMA UNIFICADO DE ANIMACIÓN
   ------------------------------------------------------------
   Separa explícitamente:
     1. Estado físico / gameplay (07_player.js, 10_boss.js)
     2. Máquina de estados de animación con prioridades estrictas
     3. Reproducción determinista a paso fijo 60 Hz (sin drift por FPS)
     4. Eventos por frame (polvo en contacto de paso, aterrizaje, dash)
     5. Actuación cinematográfica aislada (sin mutar estado de gameplay)
   ============================================================ */
"use strict";

const AnimationSystem = {
  // Tabla explícita de prioridades (mayor número = mayor prioridad)
  PRIORITIES: {
    hurt:     100,
    dash:      90,
    talk:      85,
    interact:  80,
    crouch:    75,
    lookup:    70,
    float:     65,
    swim:      65,
    wall:      62,
    djump:     60,
    jump:      60,
    ascend:    58,
    fall:      56,
    land:      50,
    brake:     45,
    turn:      42,
    run:       40,
    walk:      35,
    idle:      10,
  },

  // Reloj determinista en ms basado exclusivamente en pasos fijos de 60 Hz (se pausa con el juego)
  simNowMs() {
    const ticks = (typeof Game !== 'undefined' && Number.isFinite(Game.time)) ? Game.time : 0;
    return ticks * (1000 / 60);
  },

  // 1) Selección determinista y mutuamente excluyente del estado visual de Nara
  resolvePlayerState(p) {
    if (!p) return 'idle';
    if (p.hurtTimer > 0) return 'hurt';
    if (p.dashTimer > 0) return 'dash';
    if (typeof Game !== 'undefined' && Game.state === 'dialogue') return 'talk';
    if (p.interacting) return 'interact';
    if (p.crouching) return 'crouch';
    if (p.lookingUp) return 'lookup';
    // Estados de agua mutuamente excluyentes: jamás mezclar 'walk' dentro del agua
    if (p.waterFloating) return 'float';
    if (p.inWater && !p.grounded) return 'swim';
    // Estados aéreos ordenados por velocidad vertical real
    if (!p.grounded) {
      if (p.wallSliding) return 'wall';
      if (p.vy < -2.2) return p.usedDoubleJump ? 'djump' : 'jump';
      if (p.vy <= 1.2) return 'ascend';
      return 'fall';
    }
    if (p.squash > 0.14) return 'land';
    if (Math.abs(p.vx) > 1.7 && ((p.facing < 0 && p.vx > 0.8) || (p.facing > 0 && p.vx < -0.8))) return 'brake';
    if (p.turnTimer > 0 && Math.abs(p.vx) <= 1.7) return 'turn';
    if (Math.abs(p.vx) > 2.2) return 'run';
    if (Math.abs(p.vx) > 0.35) return 'walk';
    return 'idle';
  },

  // 2) Avance del reloj de animación + eventos por frame (llamado 1 sola vez por tick 60 Hz)
  stepPlayer(p) {
    const nextState = this.resolvePlayerState(p);
    const prevState = p.prevVisualState || 'idle';

    // Transición de estado: reiniciar reloj solo en estados puntuales/no-loop
    if (nextState !== prevState) {
      p.prevVisualState = nextState;
      if (['jump', 'djump', 'land', 'hurt', 'turn', 'brake', 'dash'].includes(nextState)) {
        p.animTime = 0;
      }
      if (nextState === 'walk' && prevState === 'idle') {
        p.runCycle = 0;
      }
      p._lastContactFrameIdx = -1;
    }
    p.state = nextState;

    // Resolver frame actual y disparar eventos deterministas en frames de contacto
    const animTime = this.getPlayerAnimTime(p);
    if (typeof getNaraAnimationFrame === 'function') {
      const rf = getNaraAnimationFrame(nextState, animTime);
      if (rf) {
        p._resolvedFrameName = rf.name;
        // Evento de pisada sincronizado exactamente con walk_0/walk_3 y run_0/run_3
        if ((nextState === 'run' || nextState === 'walk') && p.grounded && !p.waterFloating) {
          const isContact = (rf.idx === 0 || rf.idx === 3);
          if (isContact && p._lastContactFrameIdx !== rf.idx) {
            p._lastContactFrameIdx = rf.idx;
            if (nextState === 'run' && typeof spawnParticle === 'function') {
              spawnParticle(
                p.x + (p.vx > 0 ? 2 : p.w - 2),
                p.y + p.h - 1,
                '#c9b8a0',
                { spread: 0.75, life: 13, size: 1, gravity: 0.05, upward: 0.5 }
              );
            }
          } else if (!isContact) {
            p._lastContactFrameIdx = -1;
          }
        }
      }
    }
    return nextState;
  },

  // 3) Tiempo de animación unificado para Nara (usado por drawPlayer y getWorldAnchor)
  getPlayerAnimTime(p) {
    if (!p) return 0;
    if (p.state === 'run' || p.state === 'walk') return p.runCycle || 0;
    if (p.state === 'crouch') return (Math.abs(p.vx) > 0.25) ? (p.crouchFrame || 0) : 0;
    if (p.state === 'dash') {
      // Mapeo normalizado a la duración física real del dash -> siempre recorre dash_0 -> dash_1 -> dash_2
      const total = Math.max(1, p.dashTotal || (typeof CFG !== 'undefined' ? CFG.DASH_DURATION : 12));
      const k = Math.max(0, Math.min(1, (p.dashElapsed || 0) / total));
      if (k < 0.22) return 0;      // dash_0 (arranque)
      if (k < 0.78) return 5;      // dash_1 (impulso sostenido)
      return 12;                   // dash_2 (recuperación limpia)
    }
    return p.animTime || 0;
  },

  // 4) Actuación cinematográfica completamente aislada del estado de gameplay
  drawCinematicActor(ctx2, actorId, x, y, pose = 'idle', t = 0, emotion = 'ira', facing = 1, alpha = 1, scale = 1) {
    if (!ctx2) return false;
    if (actorId === 'nara') {
      if (typeof drawNaraCinematic === 'function') {
        return drawNaraCinematic(ctx2, x, y, pose, t, emotion, facing, alpha, scale, typeof Game !== 'undefined' ? Game.accessory : null, null);
      }
      return false;
    }
    if (typeof NPCRework !== 'undefined') {
      ctx2.save();
      ctx2.globalAlpha *= (Number.isFinite(alpha) ? Math.max(0, Math.min(1, alpha)) : 1);
      NPCRework.drawNPC(ctx2, actorId, x, y, facing, t, emotion, scale, pose);
      ctx2.restore();
      return true;
    }
    return false;
  },
};

window.AnimationSystem = AnimationSystem;
