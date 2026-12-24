/* ============================================================
   EMO-SHIFT TRAVEL v9.2 — MÓDULO 12: CÁMARA
   ------------------------------------------------------------
   v9.2 — Cambios:
   • En co-op: la cámara se centra en el PUNTO MEDIO entre P1 y
     P2 (en vez de solo P1). Si uno está muerto, sigue al vivo.
   • shakeAmount = 0 desactiva COMPLETAMENTE la sacudida (no se
     aplica ni un 0 multiplicado — útil para accesibilidad).
   • La cámara se CLAMPEA a los límites del nivel. Antes esto ya
     se hacía, pero ahora se asegura también en el caso de
     single-player con jugador fuera de los límites (p. ej. justo
     antes de reaparecer).
   ============================================================ */
"use strict";

function updateCamera(){
  // v9.2: en co-op, centra entre ambos jugadores vivos. Si uno
  // está muerto, sigue solo al vivo. Si ambos muertos, no actualiza.
  let players = getActivePlayers().filter(p => !p.dead && p.active);
  if(players.length === 0) return;
  let cx = 0, cy = 0;
  for(const p of players){ cx += p.x + p.w/2; cy += p.y + p.h/2; }
  cx /= players.length; cy /= players.length;

  let targetX = cx - CFG.VIEW_W/2;
  const targetY = cy - CFG.VIEW_H/2;
  // v13.21 — Look-ahead suave: la cámara se adelanta en la dirección
  // del movimiento horizontal del jugador. Mejora la anticipación de
  // obstáculos y enemigos sin mover bruscamente la vista.
  if(typeof cameraLookAhead === 'function'){
    targetX = cameraLookAhead(targetX, players);
  }
  Game.camera.x += (targetX - Game.camera.x) * 0.12;
  Game.camera.y += (targetY - Game.camera.y) * 0.12;

  // CLAMP a los límites del nivel. Si el nivel es más pequeño que la
  // vista (en altura), centra verticalmente.
  const wW = Game.currentLevel.data[0].length * CFG.TILE;
  const wH = Game.currentLevel.data.length * CFG.TILE;
  Game.camera.x = Math.max(0, Math.min(wW - CFG.VIEW_W, Game.camera.x));
  if(wH >= CFG.VIEW_H){
    Game.camera.y = Math.max(0, Math.min(wH - CFG.VIEW_H, Game.camera.y));
  } else {
    // Nivel más bajo que la vista: centra verticalmente
    Game.camera.y = (wH - CFG.VIEW_H) / 2;
  }

  // v9.2: shakeAmount=0 desactiva completamente la sacudida. Antes
  // se aplicaba * 0, pero algunas llamadas usaban Math.max(Game.camera.shake, ...)
  // que daba mínimo 3px. Ahora se garantiza cero absoluto.
  if(Game.settings.shakeAmount <= 0){
    Game.camera.shake = 0;
  } else if(Game.camera.shake > 0){
    Game.camera.shake *= 0.85;
    if(Game.camera.shake < 0.5) Game.camera.shake = 0;
  }
}
