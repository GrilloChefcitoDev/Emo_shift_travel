/* ============================================================
   EMO-SHIFT TRAVEL v9.2 — MÓDULO 11: PARTÍCULAS
   ------------------------------------------------------------
   v9.2 — Mejoras de rendimiento y control de efectos:
   • MAX_PARTICLES: límite duro (300). Si se supera, se descartan
     las partículas más viejas (FIFO).
   • reduceFx ahora ACTUALMENTE reduce partículas:
     - En spawn: reduce el count a 50% y la vida a 70%.
     - Pool de objetos: las partículas se reutilizan en vez de
       crear nuevas cada frame.
   • spawnParticle acepta el flag opts.skipReduceFx para que
     ciertos efectos esenciales (impacto de jefe, logro) no se
     recorten aunque el jugador tenga reduceFx activo.
   ============================================================ */
"use strict";

const MAX_PARTICLES = 300;

// Pool de partículas pre-asignado (reutilización). Evita
// garbage collection de miles de objetos por segundo.
const _particlePool = [];
for(let i = 0; i < MAX_PARTICLES; i++){
  _particlePool.push({ active: false, x:0, y:0, vx:0, vy:0, color:'', life:0, maxLife:0, size:1, gravity:0 });
}

// Crea una partícula reutilizando una del pool. Si todas están
// ocupadas, descarta la más vieja (vida más baja).
function _acquireParticle(){
  for(let i = 0; i < _particlePool.length; i++){
    if(!_particlePool[i].active){
      _particlePool[i].active = true;
      return _particlePool[i];
    }
  }
  // Sin espacio: busca la partícula con menor vida restante y la reemplaza
  let victim = _particlePool[0];
  for(let i = 1; i < _particlePool.length; i++){
    if(_particlePool[i].life < victim.life) victim = _particlePool[i];
  }
  victim.active = true;
  return victim;
}

// v9.2: spawnParticle revisa reduceFx y limita partículas.
//   opts.skipReduceFx = true evita la reducción (efectos esenciales).
function spawnParticle(x, y, color, opts={}){
  // reduceFx: aplica reducción si está activo y la partícula no es esencial
  if(Game.settings.reduceFx && !opts.skipReduceFx){
    // 50% de probabilidad de no spawnear
    if(Math.random() < 0.5) return;
    // Y si ya hay muchas activas, descartar las nuevas
    let active = 0;
    for(let i = 0; i < _particlePool.length; i++) if(_particlePool[i].active) active++;
    if(active > 60) return;
  }
  // Sin reduceFx: límite duro
  if(!Game.settings.reduceFx){
    let active = 0;
    for(let i = 0; i < _particlePool.length; i++) if(_particlePool[i].active) active++;
    if(active >= MAX_PARTICLES) return;   // pool lleno: descarta
  }

  const spread = opts.spread || 2;
  let life = opts.life || 30;
  // reduceFx reduce la vida (más corta = menos partículas visibles)
  if(Game.settings.reduceFx && !opts.skipReduceFx) life = Math.floor(life * 0.7);
  const size = opts.size || 2;
  const p = _acquireParticle();
  p.x = x; p.y = y;
  p.vx = (Math.random()-0.5)*spread*2;
  p.vy = (Math.random()-0.5)*spread*2 - (opts.upward||0);
  p.color = color;
  p.life = life; p.maxLife = life; p.size = size;
  p.gravity = opts.gravity !== undefined ? opts.gravity : 0.1;
}

// Explosión de astillas cuando se rompe una barrera frágil (BB).
function spawnBreakParticles(x, y, color){
  // Estas partículas son de feedback esencial (jugador debe ver que
  // rompió la barrera): skipReduceFx=true.
  for(let i = 0; i < 18; i++){
    spawnParticle(x, y, i%2===0 ? color : '#6b1f0e',
      {spread: 2.5, life: 30 + Math.floor(Math.random()*20), size: 2, gravity: 0.25, skipReduceFx: true});
  }
}

// Avanza todas las partículas: velocidad, gravedad, vida; libera las
// expiradas de vuelta al pool. Recorre el pool completo (más rápido
// que splicear el array dinámico).
function updateParticles(){
  for(let i = 0; i < _particlePool.length; i++){
    const p = _particlePool[i];
    if(!p.active) continue;
    p.x += p.vx; p.y += p.vy;
    p.vy += p.gravity; p.vx *= 0.96;
    p.life--;
    if(p.life <= 0) p.active = false;
  }
}

// v9.2 — Helper para render: itera solo las partículas activas.
// El render lo usa en vez de Game.particles (mantenido por compat).
function forEachActiveParticle(fn){
  for(let i = 0; i < _particlePool.length; i++){
    const p = _particlePool[i];
    if(p.active) fn(p, i);
  }
}

// v9.2 — Compat con código legacy que añade partículas a
// Game.particles directamente (player.js hace eso en algunos
// blips como death/explosion). Las sincronizamos al pool.
function syncLegacyParticles(){
  if(!Game.particles || Game.particles.length === 0) return;
  for(const lp of Game.particles){
    spawnParticle(lp.x, lp.y, lp.color,
      {spread: 0, life: lp.life, size: lp.size, gravity: lp.gravity, skipReduceFx: true});
    // Forzar velocidad directa (spawnParticle usa random)
    const p = _particlePool[_particlePool.length - 1]; // last acquired
    if(p && p.active){ p.vx = lp.vx; p.vy = lp.vy; }
  }
  Game.particles.length = 0;
}
