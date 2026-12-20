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
const MAX_WEATHER_PARTICLES = 96;

// Pool de partículas pre-asignado (reutilización). Evita
// garbage collection de miles de objetos por segundo.
const _particlePool = [];
for(let i = 0; i < MAX_PARTICLES; i++){
  _particlePool.push({ active: false, x:0, y:0, vx:0, vy:0, color:'', life:0, maxLife:0, size:1, gravity:0 });
}

// Pool dedicado para clima dinámico (niebla, lluvia tenue, polvo luminoso):
// aislado del pool de combate para que el clima nunca desplace chispas o polvo de impacto.
const _weatherPool = [];
for(let i = 0; i < MAX_WEATHER_PARTICLES; i++){
  _weatherPool.push({
    active:false, kind:'dust', layer:'front',
    x:0, y:0, vx:0, vy:0, w:2, h:2,
    alpha:0.3, phase:0, color:'#d2bd84',
    life:0, maxLife:0
  });
}
let _weatherLevelTag = '';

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
    if(Math.random() < 0.5) return null;
    let active = 0;
    for(let i = 0; i < _particlePool.length; i++) if(_particlePool[i].active) active++;
    if(active > 60) return null;
  }
  // Sin reduceFx: límite duro
  if(!Game.settings.reduceFx){
    let active = 0;
    for(let i = 0; i < _particlePool.length; i++) if(_particlePool[i].active) active++;
    if(active >= MAX_PARTICLES) return null;
  }

  const spread = opts.spread !== undefined ? opts.spread : 2;
  let life = opts.life || 30;
  if(Game.settings.reduceFx && !opts.skipReduceFx) life = Math.floor(life * 0.7);
  const size = opts.size || 2;
  const p = _acquireParticle();
  p.x = x; p.y = y;
  p.vx = (Math.random()-0.5)*spread*2;
  p.vy = (Math.random()-0.5)*spread*2 - (opts.upward||0);
  p.color = color;
  p.life = life; p.maxLife = life; p.size = size;
  p.gravity = opts.gravity !== undefined ? opts.gravity : 0.1;
  return p;
}

// Explosión de astillas cuando se rompe una barrera frágil (BB).
function spawnBreakParticles(x, y, color){
  for(let i = 0; i < 18; i++){
    spawnParticle(x, y, i%2===0 ? color : '#6b1f0e',
      {spread: 2.5, life: 30 + Math.floor(Math.random()*20), size: 2, gravity: 0.25, skipReduceFx: true});
  }
}

// Destello direccional de impacto (brillo de impacto al golpear o recibir daño).
function spawnImpactFlashBurst(x, y, color, count){
  const n = count || 14;
  for(let i = 0; i < n; i++){
    const a = (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
    const spd = 2.0 + Math.random() * 2.6;
    const col = i % 3 === 0 ? '#fff5dc' : (color || '#d2492a');
    const p = spawnParticle(x, y, col, {spread: 0, life: 16 + (i % 8), size: i % 2 === 0 ? 2 : 3, gravity: 0.04, skipReduceFx: true});
    if(p){ p.vx = Math.cos(a) * spd; p.vy = Math.sin(a) * spd - 0.35; }
  }
}

// ============================================================
// SISTEMA DE CLIMA DINÁMICO POR NIVEL (niebla, lluvia tenue, polvo)
// ============================================================
const LEVEL_WEATHER_OVERRIDES = {
  // Mundo 1: Andén y vías olvidadas
  L1:  { fogCount:11, rainCount:7,  dustCount:26, windX:-0.24, fogColor:'#7a757e', fogAltColor:'#b99c72', rainColor:'#9db9b0', dustColors:['#dfbf7b','#c97b59','#efe6d2'], fogAlpha:0.10, rainAlpha:0.14, dustAlpha:0.38 },
  L2:  { fogCount:12, rainCount:0,  dustCount:28, windX:-0.36, fogColor:'#7e7880', fogAltColor:'#ad956b', dustColors:['#dcc28f','#c4936a','#efe3c8'], fogAlpha:0.10, dustAlpha:0.35 },
  L3:  { fogCount:13, rainCount:0,  dustCount:34, windX:-0.48, fogColor:'#746a7a', fogAltColor:'#c47b59', dustColors:['#e09468','#f0cf9e','#bd664c'], fogAlpha:0.13, dustAlpha:0.40 },
  // Mundo 2: Aguas, cavernas y silencios
  L4:  { fogCount:11, rainCount:34, dustCount:12, windX:-0.78, fogColor:'#6e9396', fogAltColor:'#8fb3a8', rainColor:'#9cc2ba', dustColors:['#a8ccc2','#d7e3d4','#85a9ac'], fogAlpha:0.10, rainAlpha:0.27, dustAlpha:0.26 },
  L5:  { fogCount:16, rainCount:9,  dustCount:24, windX:-0.16, fogColor:'#56747a', fogAltColor:'#7c9ea3', rainColor:'#8ab2b5', dustColors:['#b2d6d8','#e0ebe6','#7ea6ab'], fogAlpha:0.14, rainAlpha:0.16, dustAlpha:0.34 },
  L6:  { fogCount:14, rainCount:22, dustCount:22, windX:-0.62, fogColor:'#5e6f78', fogAltColor:'#9c7864', rainColor:'#8ea9ad', dustColors:['#c8b594','#9cb6b8','#d8926e'], fogAlpha:0.13, rainAlpha:0.22, dustAlpha:0.32 },
  L15: { fogCount:13, rainCount:28, dustCount:16, windX:-0.52, fogColor:'#63878a', fogAltColor:'#88a9a2', rainColor:'#97bdb8', dustColors:['#b7d8d0','#dfe7dc','#7fa4a6'], fogAlpha:0.12, rainAlpha:0.24, dustAlpha:0.28 },
  L20: { fogCount:15, rainCount:18, dustCount:18, windX:-0.25, fogColor:'#697f85', fogAltColor:'#9da99b', rainColor:'#94b3b0', dustColors:['#c9d4c4','#e4dec7','#89a5aa'], fogAlpha:0.13, rainAlpha:0.18, dustAlpha:0.28 },
  // Mundo 3: Voces, archivo y voltaje
  L7:  { fogCount:12, rainCount:0,  dustCount:30, windX: 0.22, fogColor:'#76708c', fogAltColor:'#9d92b0', dustColors:['#cfc4df','#e4d4a6','#9a91b0'], fogAlpha:0.11, dustAlpha:0.36 },
  L8:  { fogCount:14, rainCount:0,  dustCount:28, windX:-0.26, fogColor:'#7b6b7a', fogAltColor:'#b4846b', dustColors:['#d99c7b','#c7bed4','#efe1c6'], fogAlpha:0.12, dustAlpha:0.34 },
  L9:  { fogCount:15, rainCount:0,  dustCount:32, windX: 0.30, fogColor:'#6e7884', fogAltColor:'#a6b0ab', dustColors:['#d8d2c2','#a9b7b2','#9ca5b8'], fogAlpha:0.13, dustAlpha:0.36 },
  L13: { fogCount:14, rainCount:10, dustCount:26, windX:-0.32, fogColor:'#6a7682', fogAltColor:'#9ca8a4', rainColor:'#a6b8be', dustColors:['#d4d9d1','#b7c2c4','#e6dac0'], fogAlpha:0.12, rainAlpha:0.16, dustAlpha:0.32 },
  L17: { fogCount:13, rainCount:0,  dustCount:28, windX: 0.28, fogColor:'#7a6a6e', fogAltColor:'#ad8368', dustColors:['#db9a74','#e8d5b3','#9c92a4'], fogAlpha:0.12, dustAlpha:0.35 },
  L18: { fogCount:16, rainCount:0,  dustCount:24, windX: 0.14, fogColor:'#6e6980', fogAltColor:'#8d879e', dustColors:['#c4bdd4','#d8c9a8','#8b839e'], fogAlpha:0.14, dustAlpha:0.30 },
  L21: { fogCount:13, rainCount:16, dustCount:24, windX:-0.34, fogColor:'#687285', fogAltColor:'#b59d7a', rainColor:'#9cb2be', dustColors:['#e2cfa4','#b8c2d0','#d8b589'], fogAlpha:0.11, rainAlpha:0.19, dustAlpha:0.34 },
  // Mundo 4: Brisa alta, jardines y cumbre tormentosa
  L10: { fogCount:9,  rainCount:0,  dustCount:32, windX: 0.72, fogColor:'#9ca88f', fogAltColor:'#d2c28d', dustColors:['#e8d79b','#a8ba89','#f2ebd1'], fogAlpha:0.08, dustAlpha:0.40 },
  L11: { fogCount:14, rainCount:42, dustCount:22, windX:-1.05, fogColor:'#5d6e75', fogAltColor:'#929b8a', rainColor:'#a3c4be', dustColors:['#e8cf8a','#b7c9c2','#f4e8d0'], fogAlpha:0.13, rainAlpha:0.31, dustAlpha:0.36 },
  L12: { fogCount:14, rainCount:14, dustCount:36, windX:-0.72, fogColor:'#696b7e', fogAltColor:'#c8996e', rainColor:'#a4aebc', dustColors:['#e5aa78','#f2e2bd','#9bbab4'], fogAlpha:0.14, rainAlpha:0.18, dustAlpha:0.42 },
  L14: { fogCount:8,  rainCount:0,  dustCount:32, windX: 0.80, fogColor:'#98a894', fogAltColor:'#dcd09c', dustColors:['#efe1a8','#b4c696','#f6efe0'], fogAlpha:0.07, dustAlpha:0.42 },
  L16: { fogCount:9,  rainCount:0,  dustCount:34, windX: 0.56, fogColor:'#8ea184', fogAltColor:'#cbb984', dustColors:['#e6d598','#9ab47e','#f3ead2'], fogAlpha:0.08, dustAlpha:0.40 },
  L19: { fogCount:12, rainCount:12, dustCount:26, windX:-0.62, fogColor:'#7b6e68', fogAltColor:'#bd8b68', rainColor:'#9aa9ab', dustColors:['#e09f74','#d8c6a0','#a8988e'], fogAlpha:0.11, rainAlpha:0.16, dustAlpha:0.34 },
  L22: { fogCount:12, rainCount:0,  dustCount:30, windX: 0.32, fogColor:'#828b86', fogAltColor:'#c2b48c', dustColors:['#dfd1a4','#aeb9a6','#efe6cf'], fogAlpha:0.10, dustAlpha:0.36 },
  L23: { fogCount:10, rainCount:0,  dustCount:34, windX: 0.54, fogColor:'#94a38c', fogAltColor:'#d8c690', dustColors:['#ead89e','#a8be8e','#f4ecda'], fogAlpha:0.08, dustAlpha:0.40 },
  // Mundo 5: Amanecer y raíces del prisma
  L24: { fogCount:10, rainCount:0,  dustCount:36, windX: 0.34, fogColor:'#8c939e', fogAltColor:'#dfc48e', dustColors:['#f3dfb0','#d2b482','#f8f1df'], fogAlpha:0.09, dustAlpha:0.42 },
  S1:  { fogCount:16, rainCount:10, dustCount:30, windX:-0.26, fogColor:'#6c6882', fogAltColor:'#9d90ad', rainColor:'#9ea8c4', dustColors:['#c8bedb','#e3d7b8','#9188a6'], fogAlpha:0.14, rainAlpha:0.16, dustAlpha:0.36 },
  S2:  { fogCount:14, rainCount:8,  dustCount:32, windX: 0.44, fogColor:'#788782', fogAltColor:'#cbb886', rainColor:'#9db2b6', dustColors:['#e7d8a4','#b0c2aa','#f2ead5'], fogAlpha:0.12, rainAlpha:0.15, dustAlpha:0.38 },
  S3:  { fogCount:16, rainCount:12, dustCount:28, windX:-0.42, fogColor:'#5f6578', fogAltColor:'#8b92a8', rainColor:'#95a2bd', dustColors:['#b9c1d6','#d8ceb4','#848ba3'], fogAlpha:0.14, rainAlpha:0.18, dustAlpha:0.34 },
  S4:  { fogCount:14, rainCount:9,  dustCount:34, windX:-0.30, fogColor:'#786a6c', fogAltColor:'#c49870', rainColor:'#a69aa8', dustColors:['#e6ad80','#f0dfbf','#b298a6'], fogAlpha:0.13, rainAlpha:0.16, dustAlpha:0.38 },
  S5:  { fogCount:15, rainCount:10, dustCount:36, windX: 0.24, fogColor:'#6b758c', fogAltColor:'#baa27c', rainColor:'#9db4c4', dustColors:['#decb98','#9bc2ba','#c3b0d4'], fogAlpha:0.13, rainAlpha:0.17, dustAlpha:0.40 },
  S6:  { fogCount:18, rainCount:14, dustCount:34, windX:-0.58, fogColor:'#4c5064', fogAltColor:'#8d6e68', rainColor:'#8894b0', dustColors:['#d89a78','#a8a2bf','#e8d6b4'], fogAlpha:0.16, rainAlpha:0.18, dustAlpha:0.38 },
};

function getWeatherProfile(level){
  const lvl = level || (typeof Game !== 'undefined' ? Game.currentLevel : null);
  const lvlKey = (typeof Game !== 'undefined' && Game.levelKey) ? Game.levelKey : '';
  const world = (lvl && lvl.world) || 1;
  const isBoss = !!(lvl && lvl.isBoss);
  const isSecret = !!(lvl && lvl.isSecret);
  const lvlEmo = (lvl && lvl.emotion) || 'neutral';
  const curEmo = (typeof Player !== 'undefined' && Player && Player.emotion) ? Player.emotion : lvlEmo;

  // Base por mundo (estación, aguas, ecos, cielo, raíces/secretos)
  let profile = {
    fogCount: 10,
    rainCount: 0,
    dustCount: 24,
    windX: -0.28,
    fogColor: '#98a4a0',
    fogAltColor: '#bd9e70',
    rainColor: '#8eb3ac',
    dustColors: ['#d8c48d', '#f2e6c6', '#bd8b6f'],
    fogAlpha: 0.09,
    rainAlpha: 0.24,
    dustAlpha: 0.34,
  };

  if(world === 1){
    profile.fogCount = 10; profile.rainCount = 0; profile.dustCount = 26; profile.windX = -0.24;
    profile.fogColor = '#8f847c'; profile.fogAltColor = '#b99c72';
    profile.dustColors = ['#e6cfa0', '#d1a878', '#f3ead2'];
    profile.fogAlpha = 0.09; profile.dustAlpha = 0.36;
  } else if(world === 2){
    profile.fogCount = 12; profile.rainCount = 34; profile.dustCount = 12; profile.windX = -0.78;
    profile.fogColor = '#6e9396'; profile.fogAltColor = '#8fb3a8'; profile.rainColor = '#9cc2ba';
    profile.dustColors = ['#a8ccc2', '#d7e3d4', '#85a9ac'];
    profile.fogAlpha = 0.11; profile.rainAlpha = 0.27; profile.dustAlpha = 0.26;
  } else if(world === 3){
    profile.fogCount = 14; profile.rainCount = 0; profile.dustCount = 28; profile.windX = 0.18;
    profile.fogColor = '#7d7791'; profile.fogAltColor = '#9b91a8';
    profile.dustColors = ['#c9bfd6', '#d8c89e', '#9c93ad'];
    profile.fogAlpha = 0.12; profile.dustAlpha = 0.32;
  } else if(world === 4){
    profile.fogCount = 10; profile.rainCount = 0; profile.dustCount = 30; profile.windX = 0.68;
    profile.fogColor = '#9ca88f'; profile.fogAltColor = '#d2c28d';
    profile.dustColors = ['#e8d79b', '#a8ba89', '#f2ebd1'];
    profile.fogAlpha = 0.08; profile.dustAlpha = 0.40;
  } else {
    profile.fogCount = 14; profile.rainCount = isSecret ? 8 : 0; profile.dustCount = 30; profile.windX = -0.35;
    profile.fogColor = '#797f96'; profile.fogAltColor = '#b3957c'; profile.rainColor = '#9aa8c4';
    profile.dustColors = ['#d8c48d', '#9bbab4', '#baa8cc'];
    profile.fogAlpha = 0.12; profile.rainAlpha = 0.18; profile.dustAlpha = 0.38;
  }

  // Perfil curado por nivel exacto (cuando se juega en un nivel de campaña/secreto concreto)
  const ov = lvlKey && LEVEL_WEATHER_OVERRIDES[lvlKey];
  if(ov && (!level || (typeof Game !== 'undefined' && level === Game.currentLevel))){
    Object.assign(profile, ov);
  } else if(isSecret){
    profile.fogCount = Math.min(18, profile.fogCount + 3);
    if(profile.rainCount === 0){ profile.rainCount = 8; profile.rainAlpha = 0.16; profile.rainColor = '#9aa8c4'; }
    profile.dustCount = Math.min(36, profile.dustCount + 4);
  }

  if(isBoss && !ov){
    profile.windX *= 1.45;
    profile.fogAlpha = Math.min(0.16, profile.fogAlpha + 0.03);
    profile.dustCount = Math.min(34, profile.dustCount + 6);
    if(world === 2) profile.rainCount = Math.min(44, profile.rainCount + 8);
    else if(lvlEmo === 'ira' || curEmo === 'ira'){
      profile.dustColors = ['#e09468', '#f0cf9e', '#bd664c'];
    }
  }
  // Acento vivo de la emoción actual de Nara en parte de las motas luminosas
  if(typeof EMOTION_INFO !== 'undefined' && EMOTION_INFO[curEmo]){
    profile.emotionGlow = EMOTION_INFO[curEmo].glow;
  }
  if(profile.rainCount >= 20){
    profile.kind = 'rain';
  } else if(profile.fogCount >= 14 && profile.fogAlpha >= 0.12){
    profile.kind = 'fog';
  } else {
    profile.kind = 'dust';
  }
  return profile;
}

class WeatherParticleManager {
  constructor(pool){
    const raw = Array.isArray(pool) ? pool : new Array(MAX_WEATHER_PARTICLES);
    for(let i = 0; i < raw.length; i++){
      if(!raw[i] || typeof raw[i] !== 'object'){
        raw[i] = { active:false, kind:'dust', layer:'front', x:0, y:0, vx:0, vy:0, w:1, h:1, alpha:0.2, color:'#efe2c6', phase:0, life:0, maxLife:0 };
      }
    }
    this.pool = raw;
    this.levelTag = '';
    this.activeProfile = null;
  }

  resolveProfile(levelOrKey){
    const lvl = (typeof levelOrKey === 'string' && typeof LEVELS !== 'undefined')
      ? (LEVELS[levelOrKey] || (typeof Game !== 'undefined' ? Game.currentLevel : null))
      : levelOrKey;
    return getWeatherProfile(lvl);
  }

  seedSlot(wp, kind, profile, camX, camY, viewW, viewH, randomY){
    wp.active = true;
    wp.kind = kind;
    wp.phase = Math.random() * Math.PI * 2;
    wp.life = 1;
    wp.maxLife = 1;

    if(kind === 'fog'){
      wp.layer = 'back';
      wp.w = 54 + Math.floor(Math.random() * 64);
      wp.h = 10 + Math.floor(Math.random() * 14);
      wp.x = camX - 60 + Math.random() * (viewW + 120);
      wp.y = camY + viewH * (0.34 + Math.random() * 0.60);
      wp.vx = (profile.windX >= 0 ? 1 : -1) * (0.16 + Math.random() * 0.24) + profile.windX * 0.25;
      wp.vy = (Math.random() - 0.5) * 0.06;
      wp.alpha = profile.fogAlpha * (0.75 + Math.random() * 0.5);
      wp.color = Math.random() < 0.35 ? profile.fogAltColor : profile.fogColor;
    } else if(kind === 'rain'){
      wp.layer = 'front';
      wp.w = 1;
      wp.h = 6 + Math.floor(Math.random() * 4);
      wp.x = camX - 40 + Math.random() * (viewW + 100);
      wp.y = randomY ? (camY + Math.random() * viewH) : (camY - 12 - Math.random() * 40);
      wp.vx = profile.windX * 1.45 - 0.55;
      wp.vy = 4.9 + Math.random() * 2.1;
      wp.alpha = profile.rainAlpha * (0.7 + Math.random() * 0.5);
      wp.color = profile.rainColor;
    } else {
      // 'dust': partículas de luz tipo polvo
      wp.layer = 'front';
      const big = Math.random() < 0.22;
      wp.w = big ? 2 : 1;
      wp.h = big ? 2 : 1;
      wp.x = camX - 24 + Math.random() * (viewW + 48);
      wp.y = camY - 16 + Math.random() * (viewH + 32);
      wp.vx = profile.windX * 0.45 + (Math.random() - 0.5) * 0.28;
      wp.vy = -0.06 - Math.random() * 0.18;
      wp.alpha = profile.dustAlpha * (0.65 + Math.random() * 0.55);
      if(profile.emotionGlow && Math.random() < 0.28){
        wp.color = profile.emotionGlow;
      } else {
        const cols = profile.dustColors;
        wp.color = cols[Math.floor(Math.random() * cols.length)];
      }
    }
  }

  spawnSplash(x, y, color){
    for(let i = 0; i < this.pool.length; i++){
      const s = this.pool[i];
      if(!s.active){
        s.active = true;
        s.kind = 'splash';
        s.layer = 'front';
        s.x = x;
        s.y = y - 1;
        s.vx = 0;
        s.vy = 0;
        s.w = 3;
        s.h = 1;
        s.alpha = 0.42;
        s.color = color || '#b9d6ce';
        s.life = 10;
        s.maxLife = 10;
        return;
      }
    }
  }

  initForLevel(levelKey){
    const key = levelKey || (typeof Game !== 'undefined' && Game.levelKey ? Game.levelKey : '');
    this.levelTag = key;
    _weatherLevelTag = key;
    for(let i = 0; i < this.pool.length; i++) this.pool[i].active = false;
    const lvlObj = (typeof LEVELS !== 'undefined' && key && LEVELS[key]) ? LEVELS[key] : (typeof Game !== 'undefined' ? Game.currentLevel : null);
    if(!lvlObj) return null;

    const camX = (typeof Game !== 'undefined' && Game.camera && Game.camera.x) || 0;
    const camY = (typeof Game !== 'undefined' && Game.camera && Game.camera.y) || 0;
    const viewW = (typeof CFG !== 'undefined' && CFG.VIEW_W) || 960;
    const viewH = (typeof CFG !== 'undefined' && CFG.VIEW_H) || 540;
    const profile = this.resolveProfile(lvlObj);
    this.activeProfile = profile;
    const scale = (typeof Game !== 'undefined' && Game.settings && Game.settings.reduceFx) ? 0.42 : 1;

    const targetFog = Math.round(profile.fogCount * scale);
    const targetRain = Math.round(profile.rainCount * scale);
    const targetDust = Math.round(profile.dustCount * scale);

    let idx = 0;
    for(let i = 0; i < targetFog && idx < this.pool.length; i++, idx++){
      this.seedSlot(this.pool[idx], 'fog', profile, camX, camY, viewW, viewH, true);
    }
    for(let i = 0; i < targetRain && idx < this.pool.length; i++, idx++){
      this.seedSlot(this.pool[idx], 'rain', profile, camX, camY, viewW, viewH, true);
    }
    for(let i = 0; i < targetDust && idx < this.pool.length; i++, idx++){
      this.seedSlot(this.pool[idx], 'dust', profile, camX, camY, viewW, viewH, true);
    }
    return profile;
  }

  update(){
    if(typeof Game === 'undefined' || !Game.currentLevel) return;
    if(this.levelTag !== (Game.levelKey || '')){
      this.initForLevel(Game.levelKey || '');
    }
    const camX = (Game.camera && Game.camera.x) || 0;
    const camY = (Game.camera && Game.camera.y) || 0;
    const viewW = (typeof CFG !== 'undefined' && CFG.VIEW_W) || 960;
    const viewH = (typeof CFG !== 'undefined' && CFG.VIEW_H) || 540;
    const tileSize = (typeof CFG !== 'undefined' && CFG.TILE) || 28;
    const reduce = !!(Game.settings && Game.settings.reduceFx);
    const profile = this.resolveProfile(Game.currentLevel);
    this.activeProfile = profile;
    const scale = reduce ? 0.42 : 1;

    const targetFog = Math.round(profile.fogCount * scale);
    const targetRain = Math.round(profile.rainCount * scale);
    const targetDust = Math.round(profile.dustCount * scale);

    const gust = (Game.camera && Game.camera.shake > 1.5) ? Math.sin(Game.time * 0.7) * Math.min(1.6, Game.camera.shake * 0.14) : 0;

    let fogCount = 0, rainCount = 0, dustCount = 0;

    for(let i = 0; i < this.pool.length; i++){
      const wp = this.pool[i];
      if(!wp.active) continue;

      if(wp.kind === 'splash'){
        wp.life--;
        wp.w += 0.35;
        if(wp.life <= 0) wp.active = false;
        continue;
      }

      if(wp.kind === 'fog'){
        fogCount++;
        if(fogCount > targetFog){ wp.active = false; continue; }
        wp.x += wp.vx + gust * 0.35;
        wp.y += Math.sin(Game.time * 0.015 + wp.phase) * 0.08 + wp.vy;
        if(wp.x + wp.w < camX - 90) wp.x = camX + viewW + 30;
        else if(wp.x > camX + viewW + 90) wp.x = camX - wp.w - 30;
        if(wp.y < camY - 30 || wp.y > camY + viewH + 30){
          wp.y = camY + viewH * (0.35 + Math.random() * 0.58);
        }
      } else if(wp.kind === 'rain'){
        rainCount++;
        if(rainCount > targetRain){ wp.active = false; continue; }
        wp.x += wp.vx + gust * 0.75;
        wp.y += wp.vy;
        let hitSurface = false;
        if(!reduce && typeof tileAt === 'function'){
          const tx = Math.floor(wp.x / tileSize);
          const ty = Math.floor(wp.y / tileSize);
          const tile = tileAt(tx, ty);
          if(tile === '#' || tile === 'B' || tile === 'W'){
            hitSurface = true;
            if(Math.random() < 0.25){
              this.spawnSplash(wp.x, ty * tileSize, wp.color);
            }
          }
        }
        if(hitSurface || wp.y > camY + viewH + 16 || wp.x < camX - 80 || wp.x > camX + viewW + 80){
          this.seedSlot(wp, 'rain', profile, camX, camY, viewW, viewH, false);
        }
      } else {
        dustCount++;
        if(dustCount > targetDust){ wp.active = false; continue; }
        wp.x += wp.vx + gust * 0.5 + Math.sin(Game.time * 0.025 + wp.phase) * 0.14;
        wp.y += wp.vy + Math.cos(Game.time * 0.02 + wp.phase) * 0.10;
        if(wp.x < camX - 36) wp.x = camX + viewW + 24;
        else if(wp.x > camX + viewW + 36) wp.x = camX - 24;
        if(wp.y < camY - 24) wp.y = camY + viewH + 16;
        else if(wp.y > camY + viewH + 24) wp.y = camY - 12;
      }
    }

    for(let i = 0; i < this.pool.length; i++){
      if(this.pool[i].active) continue;
      if(fogCount < targetFog){
        this.seedSlot(this.pool[i], 'fog', profile, camX, camY, viewW, viewH, true);
        fogCount++;
      } else if(rainCount < targetRain){
        this.seedSlot(this.pool[i], 'rain', profile, camX, camY, viewW, viewH, false);
        rainCount++;
      } else if(dustCount < targetDust){
        this.seedSlot(this.pool[i], 'dust', profile, camX, camY, viewW, viewH, true);
        dustCount++;
      } else {
        break;
      }
    }
  }

  drawLayer(renderCtx, camX, camY, viewW, viewH, layer){
    if(!renderCtx) return;
    const targetLayer = layer || 'front';
    const t = (typeof Game !== 'undefined' ? Game.time : 0);
    renderCtx.save();
    for(let i = 0; i < this.pool.length; i++){
      const wp = this.pool[i];
      if(!wp.active || wp.layer !== targetLayer) continue;
      const sx = Math.round(wp.x - camX);
      const sy = Math.round(wp.y - camY);
      if(sx + wp.w < -32 || sx > viewW + 32 || sy + wp.h < -32 || sy > viewH + 32) continue;

      if(wp.kind === 'fog'){
        const pulse = 0.8 + 0.2 * Math.sin(t * 0.02 + wp.phase);
        renderCtx.globalAlpha = wp.alpha * pulse;
        renderCtx.fillStyle = wp.color;
        renderCtx.fillRect(sx, sy, wp.w, wp.h);
        renderCtx.globalAlpha = wp.alpha * 0.55 * pulse;
        renderCtx.fillRect(sx + 8, sy - 3, Math.max(12, wp.w - 16), 3);
      } else if(wp.kind === 'rain'){
        renderCtx.globalAlpha = wp.alpha;
        renderCtx.fillStyle = wp.color;
        const lean = wp.vx < -0.5 ? -1 : (wp.vx > 0.5 ? 1 : 0);
        renderCtx.fillRect(sx, sy, 1, Math.ceil(wp.h * 0.55));
        renderCtx.fillRect(sx + lean, sy + Math.floor(wp.h * 0.45), 1, Math.ceil(wp.h * 0.55));
      } else if(wp.kind === 'splash'){
        const k = wp.life / Math.max(1, wp.maxLife);
        renderCtx.globalAlpha = wp.alpha * k;
        renderCtx.fillStyle = wp.color;
        const hw = Math.round(wp.w * 0.5);
        renderCtx.fillRect(sx - hw, sy, 1, 1);
        renderCtx.fillRect(sx + hw, sy, 1, 1);
      } else {
        const tw = 0.55 + 0.45 * Math.sin(t * 0.05 + wp.phase);
        renderCtx.globalAlpha = wp.alpha * tw;
        renderCtx.fillStyle = wp.color;
        renderCtx.fillRect(sx, sy, wp.w, wp.h);
        if(wp.w >= 2 && tw > 0.85){
          renderCtx.globalAlpha = wp.alpha * 0.36;
          renderCtx.fillRect(sx - 1, sy, wp.w + 2, 1);
          renderCtx.fillRect(sx, sy - 1, 1, wp.h + 2);
        }
      }
    }
    renderCtx.globalAlpha = 1;
    renderCtx.restore();
  }

  getStats(){
    let fog = 0, rain = 0, dust = 0, splash = 0;
    for(let i = 0; i < this.pool.length; i++){
      const wp = this.pool[i];
      if(!wp || !wp.active) continue;
      if(wp.kind === 'fog') fog++;
      else if(wp.kind === 'rain') rain++;
      else if(wp.kind === 'splash') splash++;
      else dust++;
    }
    const activeCount = fog + rain + dust + splash;
    return { fog, rain, dust, splash, total: activeCount, activeCount, levelKey: this.levelTag, kind: this.activeProfile ? this.activeProfile.kind : 'dust' };
  }
}

const WeatherManager = new WeatherParticleManager(_weatherPool);

function initLevelWeather(levelKey){ return WeatherManager.initForLevel(levelKey); }
function updateWeatherParticles(){ WeatherManager.update(); }
function drawWeatherParticles(renderCtx, camX, camY, viewW, viewH, layer){ WeatherManager.drawLayer(renderCtx, camX, camY, viewW, viewH, layer); }
function getWeatherStats(){ return WeatherManager.getStats(); }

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
  updateWeatherParticles();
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
    const p = spawnParticle(lp.x, lp.y, lp.color,
      {spread: 0, life: lp.life, size: lp.size, gravity: lp.gravity, skipReduceFx: true});
    if(p && p.active){ p.vx = lp.vx; p.vy = lp.vy; }
  }
  Game.particles.length = 0;
}
