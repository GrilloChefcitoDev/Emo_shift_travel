/* ============================================================
   EMO-SHIFT TRAVEL v13.21 — MÓDULO 40: GAME FEEL
   ------------------------------------------------------------
   Mejoras de "peso" y feedback visual sin tocar mecánicas,
   controles, niveles ni sprites del personaje:

   • Hit-stop: congela la simulación del mundo unos frames tras
     un impacto (daño al jugador, golpe a jefe) para dar peso.
     Los overlays (viñeta, texto flotante) SÍ siguen animándose.
   • Viñeta de daño: flash rojo en los bordes del canvas al
     recibir daño; se desvanece en ~18 frames.
   • Aviso de vida baja: cuando HP === 1, viñeta roja pulsante
     (ritmo de "latido") para avisar al jugador.
   • Texto flotante de combate: muestra "-1" al recibir daño y
     "+1" al recoger un fragmento, con flotación + desvanecido.
   • Knockback de daño: pequeño retroceso del jugador según la
     dirección del golpe (mejora la legibilidad del impacto).
   • Cámara con look-ahead: la cámara se adelanta unos píxeles
     en la dirección del movimiento horizontal del jugador.

   Todas las funciones son defensivas (typeof checks) para no
   romper el arranque si otro módulo aún no está cargado.
   ============================================================ */
"use strict";

// Inicializa propiedades de game-feel en Game (idempotente).
(function initGameFeelState(){
  if(typeof Game === 'undefined') return;
  if(typeof Game.hitStop !== 'number')      Game.hitStop = 0;
  if(typeof Game.damageFlash !== 'number')  Game.damageFlash = 0;
  if(typeof Game.lowHpPulse !== 'number')   Game.lowHpPulse = 0;
  if(!Array.isArray(Game.floatingTexts))    Game.floatingTexts = [];
  if(!Array.isArray(Game.impactRings))      Game.impactRings = [];
  // Look-ahead suave de cámara. Lo guardamos como PRIMITIVA en Game
  // (no dentro de Game.camera) porque 15_level_manager.js reemplaza
  // Game.camera por un objeto nuevo al cargar cada nivel, lo que
  // borraría cualquier propiedad añadida allí.
  if(typeof Game.cameraLookAheadX !== 'number') Game.cameraLookAheadX = 0;
})();

// ---------- API pública ----------

// Dispara un hit-stop: el mundo se congela `frames` ticks (los
// overlays siguen). Tope de 8 frames para no romper la jugabilidad.
function triggerHitStop(frames){
  if(typeof Game === 'undefined') return;
  // CAL-MOV-05: tope máximo 4 ticks (~67 ms, estrictamente < 80 ms)
  const f = Math.max(0, Math.min(4, frames|0));
  if(f > Game.hitStop) Game.hitStop = f;
}

// Activa la viñeta de daño durante `frames` ticks.
function triggerDamageVignette(frames){
  if(typeof Game === 'undefined') return;
  const f = Math.max(0, Math.min(30, frames|0));
  if(f > Game.damageFlash) Game.damageFlash = f;
}

// Spawnea un texto flotante en coordenadas de MUNDO.
//   text  → string a mostrar ("-1", "+1", "¡FRAGMENTO!")
//   color → color CSS ("#d2492a")
//   opts  → {vy, life, size, weight}
function spawnFloatingText(x, y, text, color, opts){
  if(typeof Game === 'undefined') return;
  if(Game.settings && Game.settings.reduceFx) return; // respeta reduceFx
  const o = opts || {};
  Game.floatingTexts.push({
    x, y,
    text: String(text),
    color: color || '#f4e8d0',
    vy: o.vy != null ? o.vy : -0.55,        // flotación hacia arriba
    life: o.life != null ? o.life : 38,
    maxLife: o.life != null ? o.life : 38,
    size: o.size != null ? o.size : 10,
    weight: o.weight || 'normal',
  });
  // Tope: 24 textos simultáneos (FIFO).
  if(Game.floatingTexts.length > 24) Game.floatingTexts.shift();
}

// Aplica knockback al jugador `p` según la posición `fromX` (mundo)
// del origen del golpe. Si fromX es null/undefined, usa la dirección
// del movimiento del jugador.
function applyDamageKnockback(p, fromX){
  if(!p || p.dead) return;
  let dir;
  if(fromX != null){
    dir = (p.x + p.w/2) < fromX ? -1 : 1; // alejarse del origen real
  } else {
    // P04 FIX (OBS-08): p.facing es numérico (-1 / 1), nunca string 'left'
    dir = (p.facing < 0 || p.facing === 'left') ? 1 : -1;
  }
  p.vx = dir * 3.4;
  p.vy = -2.6; // pequeño "hop" de impacto
}

// ---------- Update (decae contadores y avanza textos) ----------
// Llamado cada tick desde fixedUpdate (incluso durante hit-stop).
function updateGameFeel(){
  if(typeof Game === 'undefined') return;
  if(Game.damageFlash > 0) Game.damageFlash--;
  // Pulso de vida baja avanza siempre para mantener el "latido".
  Game.lowHpPulse = (Game.lowHpPulse + 1) % 120;
  // Avanza y poda anillos de impacto.
  if(Array.isArray(Game.impactRings) && Game.impactRings.length){
    const nextRings = [];
    for(const r of Game.impactRings){
      r.life--;
      if(r.life > 0) nextRings.push(r);
    }
    Game.impactRings = nextRings;
  }
  // Avanza y poda textos flotantes.
  if(Game.floatingTexts.length){
    const next = [];
    for(const t of Game.floatingTexts){
      t.y += t.vy;
      t.vy *= 0.96;        // amortece la flotación
      t.life--;
      if(t.life > 0) next.push(t);
    }
    Game.floatingTexts = next;
  }
}

function triggerImpactRing(x, y, color, opts){
  if(typeof Game === 'undefined') return;
  if(Game.settings && Game.settings.reduceFx && !(opts && opts.essential)) return;
  if(!Array.isArray(Game.impactRings)) Game.impactRings = [];
  const o = opts || {};
  const maxLife = o.life || 16;
  Game.impactRings.push({
    x, y,
    color: color || '#fff2d8',
    r0: o.r0 || 6,
    r1: o.r1 || 28,
    life: maxLife,
    maxLife,
    lineWidth: o.lineWidth || 2
  });
  if(Game.impactRings.length > 18) Game.impactRings.shift();
}

function drawImpactRings(ctx){
  if(typeof Game === 'undefined' || !Array.isArray(Game.impactRings) || !Game.impactRings.length) return;
  if(!Game.camera) return;
  ctx.save();
  for(const r of Game.impactRings){
    const k = 1 - r.life / Math.max(1, r.maxLife);
    const rad = r.r0 + (r.r1 - r.r0) * k;
    const sx = Math.round(r.x - Game.camera.x);
    const sy = Math.round(r.y - Game.camera.y);
    ctx.globalAlpha = Math.max(0, (1 - k) * 0.85);
    ctx.strokeStyle = r.color;
    ctx.lineWidth = Math.max(1, r.lineWidth * (1 - k * 0.5));
    ctx.beginPath();
    ctx.arc(sx, sy, rad, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

// ---------- Render (overlays sobre el mundo) ----------
// Dibuja la viñeta de daño y el aviso de vida baja. Llamado por
// render() DESPUÉS de ctx.restore() (ya en coords de pantalla).
function drawDamageVignette(ctx){
  if(typeof Game === 'undefined') return;
  if(typeof CFG === 'undefined') return;
  const W = CFG.VIEW_W, H = CFG.VIEW_H;
  // 1) Viñeta de daño: intensidad según damageFlash restante.
  if(Game.damageFlash > 0){
    const k = Game.damageFlash / 30;        // 0..1
    const a = Math.min(0.55, 0.55 * k);
    drawEdgeVignette(ctx, W, H, 'rgba(178,40,28,'+a.toFixed(3)+')', 90);
  }
  // 2) Aviso de vida baja: HP === 1 y jugando → latido rojo.
  if(Game.state === 'playing' && typeof Player !== 'undefined' && Player && !Player.dead){
    if(Player.hp === 1 && Player.maxHp > 1){
      // Latido: dos picos por ciclo de 120 ticks (~2s).
      const phase = Game.lowHpPulse / 120;     // 0..1
      const beat = Math.max(
        Math.exp(-Math.pow((phase - 0.05) * 12, 2)),     // primer pico
        Math.exp(-Math.pow((phase - 0.22) * 14, 2)) * 0.7 // segundo pico
      );
      const a = 0.18 + 0.32 * beat;
      drawEdgeVignette(ctx, W, H, 'rgba(170,30,24,'+a.toFixed(3)+')', 70);
    }
  }
}

// Dibuja una viñeta suave en los bordes del canvas. `depth` es la
// distancia en píxeles desde el borde donde empieza a degradarse.
function drawEdgeVignette(ctx, W, H, color, depth){
  // Usamos gradientes radiales simulados con cuatro rectángulos
  // con gradientes lineales (más barato y compatible).
  ctx.save();
  // Top
  let g = ctx.createLinearGradient(0, 0, 0, depth);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, depth);
  // Bottom
  g = ctx.createLinearGradient(0, H - depth, 0, H);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, H - depth, W, depth);
  // Left
  g = ctx.createLinearGradient(0, 0, depth, 0);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, depth, H);
  // Right
  g = ctx.createLinearGradient(W - depth, 0, W, 0);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, color);
  ctx.fillStyle = g;
  ctx.fillRect(W - depth, 0, depth, H);
  ctx.restore();
}

// Dibuja los textos flotantes. Llamado dentro del bloque con
// camera shake aplicado (usa coords de mundo → resta cámara).
function drawFloatingTexts(ctx){
  if(typeof Game === 'undefined') return;
  if(!Game.floatingTexts.length) return;
  if(typeof Game === 'undefined' || !Game.camera) return;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for(const t of Game.floatingTexts){
    const sx = t.x - Game.camera.x;
    const sy = t.y - Game.camera.y;
    const a = Math.min(1, t.life / 12);     // fade en los últimos 12 ticks
    const scale = 1 + (1 - t.life / t.maxLife) * 0.18;
    ctx.globalAlpha = a;
    ctx.font = (t.weight === 'bold' ? 'bold ' : '') + Math.round(t.size * scale) + 'px Silkscreen, monospace';
    // Sombra para legibilidad.
    ctx.fillStyle = 'rgba(0,0,0,' + (0.55 * a).toFixed(3) + ')';
    ctx.fillText(t.text, sx + 1, sy + 1);
    ctx.fillStyle = t.color;
    ctx.fillText(t.text, sx, sy);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

// ---------- Hook de cámara: look-ahead suave ----------
// Llamado desde updateCamera() DESPUÉS de calcular targetX/Y y
// ANTES del clamp. Recibe {targetX, targetY, players} y devuelve
// un targetX ajustado con look-ahead.
function cameraLookAhead(targetX, players){
  if(!players || !players.length) return targetX;
  // Velocidad media horizontal de los jugadores vivos.
  let vx = 0, n = 0;
  for(const p of players){
    if(!p.dead && p.active){ vx += p.vx; n++; }
  }
  if(n === 0) return targetX;
  vx /= n;
  // Look-ahead objetivo: hasta ±36px según velocidad.
  const desired = Math.max(-36, Math.min(36, vx * 4));
  // Suavizado exponencial (mismo factor que la cámara).
  // Defensivo: si por cualquier motivo la primitiva se pierde, la
  // reiniciamos a 0 antes de integrar.
  if(typeof Game.cameraLookAheadX !== 'number' || isNaN(Game.cameraLookAheadX)){
    Game.cameraLookAheadX = 0;
  }
  Game.cameraLookAheadX += (desired - Game.cameraLookAheadX) * 0.10;
  return targetX + Game.cameraLookAheadX;
}
