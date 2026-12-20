/* ============================================================
   EMO-SHIFT TRAVEL v5.0 — MÓDULO 1: CONFIGURACIÓN
   Módulo separado desde index3.html (código original intacto)
   ============================================================ */
"use strict";
// ============================================================
// MÓDULO 1: CONFIGURACIÓN
// ============================================================
const CFG = {
  VIEW_W: 960, VIEW_H: 540, TILE: 28,
  GRAVITY: 0.55, FALL_GRAV_MUL: 1.12, APEX_VY_THRESHOLD: 1.5, APEX_GRAV_MUL: 0.82,
  MAX_FALL: 10.5,
  MOVE_ACCEL: 0.75, MOVE_ACCEL_AIR: 0.58, TURN_ACCEL_GROUND: 1.25, DECEL_GROUND: 0.85,
  MAX_RUN: 3.8, MAX_RUN_CROUCH: 1.6, IRA_SPEED_MUL: 1.06,
  FRICTION_GROUND: 0.74, FRICTION_AIR: 0.90,
  JUMP_VEL: -10.8, JUMP_CUT: 0.52, LAND_BUFFER_GUARD_PX: 6,
  // v13.23 — Auditoría AAA: coyote 6 frames y jump buffer 8 frames (estándar Celeste).
  COYOTE_FRAMES: 6, JUMP_BUFFER_FRAMES: 8,
  WALL_SLIDE_SPEED: 2.0, WALL_JUMP_X: 6.5, WALL_JUMP_Y: -10.2, WALL_JUMP_LOCK: 7, WALL_COYOTE_FRAMES: 4,
  DASH_SPEED: 9.8, DASH_DURATION: 10, DASH_COOLDOWN: 26,
  DASH_BUFFER_FRAMES: 4, DASH_END_VX_MUL: 1.15, DASH_HIT_GRACE: 4, DASH_COMMIT_FRAMES: 4,
  DOUBLE_JUMP_VEL: -9.8, SLOW_FALL_CALMA: 1.7,
  WIND_BOOST: -6.8, STEAM_BOOST: -6.2, VALVE_HEAT_FRAMES: 300,
  CROUCH_H: 16, STAND_H: 26,
  // v7.0 — elementos interactivos del suelo
  SPRING_VY: -13.5,      // impulso del resorte (J): ~5.5-6 tiles de altura
  SPRING_NO_CUT: 34,     // frames donde el salto no se recorta tras resorte
  SPRING_COOLDOWN: 6,    // evita doble disparo en el mismo rebote
  BRITTLE_FRAMES: 45,    // frames (~0.75s) que aguanta un cristal (Y) pisado
  BRITTLE_FEAR_BONUS: 15,// +0.25s extra con Miedo activo
  BRITTLE_REGEN_FRAMES: 240, // 4s para regenerar cristal quebrado
  INVULN_HIT_FRAMES: 60, // 1.0s tras recibir daño
  INVULN_RESPAWN_FRAMES: 45,
  HAZARD_RECOVERY_FRAMES: 15, // ~250ms al volver a suelo seguro tras pinchos/abismo
  DEATH_RESPAWN_FRAMES: 24,   // 400ms al volver al último checkpoint
};

// v13.19 — Paleta viva y atmosferica: más saturada, más profundidad, sin perder la identidad.
//   Cada emoción tiene un gradiente de cielo de 3 tonos (top, mid, bot) para dar profundidad.
//   Los parallax ahora tienen 3 capas con colores distinguibles.
const EMOTION_INFO = {
  ira:     { name:'IRA · BRASA',     primary:'#E0684A', accent:'#F0B57A', glow:'#F59A75', dark:'#4B2822', skyTop:'#3a1a1f', skyMid:'#2a1518', skyBot:'#1a1010', fog:'#2a1a1f', parallaxFar:'#5a363d', parallaxMid:'#3a262d', parallaxNear:'#2a1a20', ground:'#52262d', groundDark:'#321a20', groundEdge:'#E0684A', starColor:'#F59A75', moonColor:'#E8B57A' },
  calma:   { name:'CALMA · MAREA',   primary:'#6FB3A9', accent:'#E8D088', glow:'#ACD8CB', dark:'#25434b', skyTop:'#1a3848', skyMid:'#142830', skyBot:'#0a1820', fog:'#162830', parallaxFar:'#2e5660', parallaxMid:'#1e3640', parallaxNear:'#142830', ground:'#345058', groundDark:'#1d343d', groundEdge:'#6FB3A9', starColor:'#ACD8CB', moonColor:'#D8E8E0' },
  miedo:   { name:'MIEDO · VOLTAJE', primary:'#9C8AC4', accent:'#C8B5C8', glow:'#CCAED8', dark:'#39334a', skyTop:'#2a2543', skyMid:'#221f33', skyBot:'#16131f', fog:'#221f33', parallaxFar:'#403858', parallaxMid:'#302c44', parallaxNear:'#221e30', ground:'#4e4a62', groundDark:'#2a2638', groundEdge:'#9C8AC4', starColor:'#CCAED8', moonColor:'#A89BC4' },
  alegria: { name:'ALEGRÍA · BRISA', primary:'#C9B86E', accent:'#FCE5A0', glow:'#E8DC8E', dark:'#495a43', skyTop:'#2e3520', skyMid:'#252a1c', skyBot:'#161a10', fog:'#252a1c', parallaxFar:'#424828', parallaxMid:'#333626', parallaxNear:'#252a1c', ground:'#424d34', groundDark:'#283026', groundEdge:'#C9B86E', starColor:'#E8DC8E', moonColor:'#FCE5A0' },
  neutral: { name:'ANDÉN CERO',      primary:'#E8CE92', accent:'#B8ABC8', glow:'#DAB082', dark:'#30424a', skyTop:'#243040', skyMid:'#1c2530', skyBot:'#101820', fog:'#1c2530', parallaxFar:'#384150', parallaxMid:'#28313c', parallaxNear:'#1c2530', ground:'#3e4650', groundDark:'#252d35', groundEdge:'#E8CE92', starColor:'#DAB082', moonColor:'#E8CE92' }
};

const DIFFICULTY = {
  easy:   { name:'FÁCIL', hp:5, enemySpeed:0.7, checkpointFreq:1, tip:'Modo exploración' },
  normal: { name:'NORMAL', hp:3, enemySpeed:1.0, checkpointFreq:1, tip:'Experiencia equilibrada' },
  hard:   { name:'DIFÍCIL', hp:2, enemySpeed:1.25, checkpointFreq:0.5, tip:'Para expertos' },
};

