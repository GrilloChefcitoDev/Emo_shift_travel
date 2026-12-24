/* ============================================================
   EMO-SHIFT TRAVEL v5.0 — MÓDULO 20: UI / MENÚ MANAGEMENT
   Módulo separado desde index3.html (código original intacto)
   ============================================================ */
"use strict";
// ============================================================
// MÓDULO 20: UI / MENÚ MANAGEMENT
// ============================================================
function hideAllOverlays(){
  // v9.2: cancelar transiciones pendientes antes de ocultar overlays.
  // Evita que un setTimeout programado abra otra pantalla después
  // de que el usuario ya haya decidido ir a otra.
  if(typeof cancelPendingScreenTimers === 'function') cancelPendingScreenTimers();
  if(typeof stopCreditsRoll==='function') stopCreditsRoll();
  if(typeof stopMainMenuBackdrop==='function') stopMainMenuBackdrop();
  if(typeof stopCustomizePreview==='function') stopCustomizePreview();
  const loreOv = document.getElementById('loreFragmentOverlay');
  if(loreOv) loreOv.remove();
  document.querySelectorAll('.overlay').forEach(o => o.classList.remove('show'));
}

let _menuBgRaf = null;
function stopMainMenuBackdrop(){
  if(_menuBgRaf){ cancelAnimationFrame(_menuBgRaf); _menuBgRaf = null; }
}
function drawMainMenuBackdrop(nowSec){
  const cv = document.getElementById('menuBgCanvas');
  if(!cv) return;
  const c2 = cv.getContext('2d');
  c2.imageSmoothingEnabled = false;
  const W = cv.width, H = cv.height;
  // Cielo nocturno liminal en bandas limpias pixel-art
  c2.fillStyle = '#0a0f18'; c2.fillRect(0, 0, W, H);
  c2.fillStyle = '#0f1724'; c2.fillRect(0, Math.floor(H*0.26), W, Math.floor(H*0.30));
  c2.fillStyle = '#151f2f'; c2.fillRect(0, Math.floor(H*0.56), W, Math.floor(H*0.24));
  c2.fillStyle = '#101723'; c2.fillRect(0, Math.floor(H*0.80), W, Math.ceil(H*0.20));

  // Estrellas con parpadeo determinista
  for(let i=0; i<64; i++){
    const sx = (i * 73 + 17) % W;
    const sy = (i * 37 + 9) % Math.floor(H * 0.56);
    const pulse = 0.28 + 0.52 * (0.5 + 0.5 * Math.sin(nowSec * 1.5 + i * 1.7));
    c2.fillStyle = (i % 5 === 0)
      ? `rgba(224,188,118,${pulse.toFixed(2)})`
      : (i % 7 === 0 ? `rgba(126,196,207,${pulse.toFixed(2)})` : `rgba(228,224,212,${(pulse*0.8).toFixed(2)})`);
    const sz = (i % 9 === 0) ? 2 : 1;
    c2.fillRect(sx, sy, sz, sz);
  }

  // Horizonte de edificios distantes con ventanas cálidas
  for(let i=0; i<12; i++){
    const bw = 26 + ((i * 19) % 28);
    const bh = 28 + ((i * 23) % 44);
    const bx = i * 42 - 6;
    const by = Math.floor(H * 0.74) - bh;
    c2.fillStyle = '#111926';
    c2.fillRect(bx, by, bw, bh);
    c2.fillStyle = '#1a2536';
    c2.fillRect(bx, by, bw, 2);
    for(let wy = by + 6; wy < by + bh - 6; wy += 9){
      for(let wx = bx + 4; wx < bx + bw - 5; wx += 8){
        if(((wx + wy + i) % 5) === 0){
          c2.fillStyle = ((wx + i) % 2 === 0) ? 'rgba(226,182,89,0.45)' : 'rgba(126,196,207,0.28)';
          c2.fillRect(wx, wy, 3, 4);
        }
      }
    }
  }

  // Viaducto del Andén Cero
  const vy = Math.floor(H * 0.76);
  c2.fillStyle = '#0d131d';
  c2.fillRect(0, vy, W, 6);
  c2.fillStyle = '#263447';
  c2.fillRect(0, vy, W, 2);
  for(let px = 18; px < W; px += 64){
    c2.fillStyle = '#0b1018';
    c2.fillRect(px, vy + 6, 12, H - vy);
    c2.fillStyle = '#1c2635';
    c2.fillRect(px + 2, vy + 6, 2, H - vy);
  }

  // Tren espectral cruzando suavemente el viaducto
  const trainW = 164;
  const tx = Math.floor(((nowSec * 22) % (W + trainW + 80)) - trainW - 20);
  c2.fillStyle = '#1e2b3a';
  c2.fillRect(tx, vy - 14, trainW, 13);
  c2.fillStyle = '#4e6378';
  c2.fillRect(tx, vy - 15, trainW, 2);
  for(let w = 0; w < 6; w++){
    const wx = tx + 10 + w * 25;
    c2.fillStyle = 'rgba(235,196,112,0.85)';
    c2.fillRect(wx, vy - 11, 16, 6);
    c2.fillStyle = 'rgba(235,196,112,0.12)';
    c2.fillRect(wx - 2, vy - 13, 20, 10);
  }
  // Haz frontal de luz del tren
  c2.fillStyle = 'rgba(235,196,112,0.14)';
  c2.beginPath();
  c2.moveTo(tx + trainW, vy - 8);
  c2.lineTo(tx + trainW + 52, vy - 18);
  c2.lineTo(tx + trainW + 52, vy + 2);
  c2.closePath();
  c2.fill();

  // Faroles cálidos del andén en primer plano (izquierda y derecha)
  for(const lx of [34, W - 40]){
    c2.fillStyle = '#1a2330';
    c2.fillRect(lx + 2, vy - 26, 2, 26);
    c2.fillStyle = '#e2b659';
    c2.fillRect(lx, vy - 30, 6, 6);
    const glowR = 16 + Math.sin(nowSec * 2.2 + lx) * 2;
    c2.fillStyle = 'rgba(226,182,89,0.12)';
    c2.beginPath();
    c2.arc(lx + 3, vy - 27, glowR, 0, Math.PI * 2);
    c2.fill();
  }

  // Motas luminosas flotando hacia arriba (4 emociones)
  const moteCols = ['#e0684a', '#6fb3a9', '#9c8ac4', '#c9b86e'];
  for(let i=0; i<16; i++){
    const mx = Math.floor(((i * 39 + nowSec * (4 + (i % 3))) % W));
    const my = Math.floor(H - (((i * 29 + nowSec * (8 + (i % 4) * 3)) % (H * 0.72))));
    c2.fillStyle = moteCols[i % 4];
    c2.globalAlpha = 0.25 + 0.25 * Math.sin(nowSec * 2 + i);
    c2.fillRect(mx, my, 2, 2);
  }
  c2.globalAlpha = 1;
}

let _creditsTimer=null,_creditsLastTime=0,_creditsPauseUntil=0,_creditsSpeed=1,_creditsPaused=false,_creditsBgRaf=null;
let _journeyResizeObserver=null;
function stopCreditsRoll(){
  if(_creditsTimer){clearInterval(_creditsTimer);_creditsTimer=null;}
  if(_creditsBgRaf){cancelAnimationFrame(_creditsBgRaf);_creditsBgRaf=null;}
}
function drawCreditsBackdrop(nowSec){
  const cv=document.getElementById('creditsBgCanvas');
  if(!cv)return;
  const ctx=cv.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  const W=cv.width,H=cv.height;
  ctx.fillStyle='#0d1418';ctx.fillRect(0,0,W,H);
  // Bandas nocturnas de cielo mineral
  ctx.fillStyle='#131e24';ctx.fillRect(0,H*0.25,W,H*0.35);
  ctx.fillStyle='#19262b';ctx.fillRect(0,H*0.60,W,H*0.40);
  // Estrellas con titileo suave
  for(let i=0;i<54;i++){
    const a=0.22+0.45*(0.5+0.5*Math.sin(nowSec*1.4+i*1.9));
    ctx.fillStyle=i%4===0?`rgba(210,189,132,${a.toFixed(2)})`:`rgba(220,214,196,${(a*0.75).toFixed(2)})`;
    ctx.fillRect((i*137)%W,(i*59)%Math.floor(H*0.62),i%6===0?2:1,i%6===0?2:1);
  }
  // Viaducto y tren silencioso de fin de viaje
  const vy=Math.floor(H*0.78);
  ctx.fillStyle='#10181c';ctx.fillRect(0,vy,W,6);
  for(let x=24;x<W;x+=96)ctx.fillRect(x,vy+6,14,H-vy);
  const tx=((nowSec*28)%(W+320))-320;
  ctx.fillStyle='#243136';ctx.fillRect(tx,vy-20,220,18);
  ctx.fillStyle='#68746b';ctx.fillRect(tx,vy-22,220,2);
  for(let c=0;c<5;c++){
    ctx.fillStyle='#b89e61';ctx.fillRect(tx+14+c*40,vy-16,22,8);
    ctx.fillStyle='#182226';ctx.fillRect(tx+16+c*40,vy-14,18,4);
  }
  // Andén lateral con Nara y Recuerdo de Tomás observando pasar el tren
  const deckY = vy + 24;
  ctx.fillStyle = '#18212a'; ctx.fillRect(0, deckY, W, H - deckY);
  ctx.fillStyle = '#c9a45c'; ctx.fillRect(0, deckY, W, 2);
  if(typeof drawNara === 'function'){
    drawNara(ctx, 74, deckY - 36, 'idle', Math.floor(nowSec * 60), 'calma', 1, 0.92, 1.35, Game.accessory, null);
  }
  if(typeof NPCRework !== 'undefined'){
    NPCRework.drawNPC(ctx, 'tomas', 132, deckY, -1, Math.floor(nowSec * 60), 'calma', 1.35, 'idle');
  }
}
function showCreditsScreen(){
  hideAllOverlays();
  const screen=document.getElementById('creditsScreen'),roll=document.getElementById('creditsRoll');
  if(!screen||!roll)return;
  screen.classList.add('show');roll.scrollTop=0;roll.focus({preventScroll:true});
  _creditsSpeed=1;_creditsPaused=false;
  _creditsPauseUntil=performance.now()+1100;_creditsLastTime=performance.now();stopCreditsRoll();
  const pauseBtn=document.getElementById('btnCreditsPause');
  const speedBtn=document.getElementById('btnCreditsSpeed');
  const syncBtns=()=>{
    if(pauseBtn) pauseBtn.textContent=_creditsPaused?'REANUDAR':'PAUSAR';
    if(speedBtn) speedBtn.textContent=_creditsSpeed+'×';
  };
  syncBtns();
  if(pauseBtn && !pauseBtn.dataset.bound){
    pauseBtn.addEventListener('click',()=>{_creditsPaused=!_creditsPaused;syncBtns();});
    pauseBtn.dataset.bound='true';
  }
  if(speedBtn && !speedBtn.dataset.bound){
    speedBtn.addEventListener('click',()=>{_creditsSpeed=_creditsSpeed===1?2:1;syncBtns();});
    speedBtn.dataset.bound='true';
  }
  const pause=()=>{_creditsPauseUntil=performance.now()+2600;};
  if(!roll.dataset.controlsBound){
    roll.addEventListener('wheel',pause,{passive:true});roll.addEventListener('touchstart',pause,{passive:true});
    roll.addEventListener('pointerdown',pause);roll.addEventListener('keydown',pause);roll.dataset.controlsBound='true';
  }
  _creditsTimer=setInterval(()=>{
    const now=performance.now(),dt=Math.min(80,now-_creditsLastTime);_creditsLastTime=now;
    if(!screen.classList.contains('show')){stopCreditsRoll();return;}
    if(_creditsPaused||document.hidden||now<_creditsPauseUntil)return;
    const max=roll.scrollHeight-roll.clientHeight;
    if(roll.scrollTop<max)roll.scrollTop=Math.min(max,roll.scrollTop+dt*0.022*_creditsSpeed);
  },32);
  const animBg=(now)=>{
    if(!screen.classList.contains('show')){_creditsBgRaf=null;return;}
    drawCreditsBackdrop(now*0.001);
    _creditsBgRaf=requestAnimationFrame(animBg);
  };
  _creditsBgRaf=requestAnimationFrame(animBg);
}

// Muestra el menú principal y oculta el resto de pantallas.
// v9.0: el menú tiene su PROPIA MÚSICA (menu.mp3) con crossfade.
function showMainMenu(){
  if(typeof OnlineCoop !== 'undefined' && OnlineCoop.socket) OnlineCoop.disconnect(false);
  // Volver al menú cierra la sesión local: JUGAR siempre inicia solo P1.
  setSessionMode('single');
  Game.state = 'menu';
  hideAllOverlays();
  document.getElementById('hud').style.display = 'none';
  document.getElementById('p2Hud').classList.remove('show');
  if(typeof updateComboHUD === 'function') updateComboHUD();
  const menuEl = document.getElementById('mainMenu');
  if(menuEl) menuEl.classList.add('show');

  // Mostrar botón CONTINUAR cuando exista progreso guardado
  const btnContinue = document.getElementById('btnContinue');
  const btnPlay = document.getElementById('btnPlay');
  const completedCount = (Game.completedLevels || []).filter(k => LEVELS[k] && !LEVELS[k].isSecret).length;
  const hasProgress = completedCount > 0 || (Game.unlockedLevels && Game.unlockedLevels.length > 1) || !!localStorage.getItem('emoShift_v3_storySeen');
  if(btnContinue){
    if(hasProgress){
      btnContinue.style.display = '';
      btnContinue.textContent = completedCount > 0 ? `CONTINUAR · ${completedCount}/24` : 'CONTINUAR VIAJE';
      btnContinue.classList.add('focused');
      if(btnPlay){ btnPlay.textContent = 'NUEVA PARTIDA'; btnPlay.classList.remove('focused'); }
    } else {
      btnContinue.style.display = 'none';
      if(btnPlay){ btnPlay.textContent = 'INICIAR VIAJE'; btnPlay.classList.add('focused'); }
    }
  }

  // Arrancar fondo animado de la estación nocturna
  stopMainMenuBackdrop();
  const tickMenuBg = (now) => {
    if(!menuEl || !menuEl.classList.contains('show')){ _menuBgRaf = null; return; }
    drawMainMenuBackdrop(now * 0.001);
    _menuBgRaf = requestAnimationFrame(tickMenuBg);
  };
  _menuBgRaf = requestAnimationFrame(tickMenuBg);
  Audio.startMusic('menu');
}

// Pantalla de elección de dificultad (FÁCIL/NORMAL/DIFÍCIL) tras la intro.
function showDifficultySelect(){
  hideAllOverlays();
  document.getElementById('difficultySelect').classList.add('show');
}

// ============================================================
// MAPA DE CAMPAÑA Y NAVEGACIÓN DE NIVELES (Prompt 05)
// La progresión SIEMPRE depende de LEVELS[k].next / LEVEL_NEXT[k]
// y Game.unlockedLevels — nunca del orden visual de los nodos.
// ============================================================
let _campaignActFilter = 'all';
let _campaignFocusedKey = null;

const CAMPAIGN_SECRET_ANCHORS = {
  S1: 'L6', S3: 'L6',
  S4: 'L9', S5: 'L9',
  S2: 'L12', S6: 'L12',
};

const CAMPAIGN_ACTS = [
  {
    id: '1', roman: 'I', short: 'I · ANDÉN', title: 'ANDÉN DE PARTIDA',
    emotion: 'ira', emotionLabel: 'IRA',
    subtitle: 'El primer tren y el despertar del viaje interior.',
    nodes: [
      { key: 'L1', x: 17, row: 0 },
      { key: 'L2', x: 50, row: 0 },
      { key: 'L3', x: 83, row: 0 },
    ],
    rows: 1, secrets: [],
  },
  {
    id: '2', roman: 'II', short: 'II · MAREA', title: 'MAREA Y CONTROL',
    emotion: 'calma', emotionLabel: 'CALMA',
    subtitle: 'Aguas que sostienen y la primera gran bifurcación tras el Guardián.',
    nodes: [
      { key: 'L4', x: 17, row: 0 },
      { key: 'L5', x: 50, row: 0 },
      { key: 'L6', x: 83, row: 0 },
      { key: 'L15', x: 17, row: 1 },
      { key: 'L17', x: 50, row: 1 },
      { key: 'L18', x: 83, row: 1 },
    ],
    rows: 2, secrets: ['S1', 'S3'],
  },
  {
    id: '3', roman: 'III', short: 'III · ESPEJOS', title: 'ARCHIVO Y ESPEJOS',
    emotion: 'miedo', emotionLabel: 'MIEDO',
    subtitle: 'Lo no dicho sale a la luz y el Espejo Roto divide las versiones.',
    nodes: [
      { key: 'L7', x: 17, row: 0 },
      { key: 'L8', x: 50, row: 0 },
      { key: 'L9', x: 83, row: 0 },
      { key: 'L13', x: 66, row: 1 },
    ],
    rows: 2, secrets: ['S4', 'S5'],
  },
  {
    id: '4', roman: 'IV', short: 'IV · CUMBRE', title: 'VIENTOS Y CUMBRE',
    emotion: 'alegria', emotionLabel: 'ALEGRÍA',
    subtitle: 'Corrientes de aire y el cruce de tres caminos hacia el cierre.',
    nodes: [
      { key: 'L10', x: 18, row: 0 },
      { key: 'L16', x: 56, row: 0 },
      { key: 'L11', x: 50, row: 1 },
      { key: 'L14', x: 83, row: 1 },
    ],
    rows: 2, secrets: [],
  },
  {
    id: '5', roman: 'V', short: 'V · CIERRE', title: 'LO PENDIENTE Y EL CIERRE',
    emotion: 'ira', emotionLabel: 'CONVERGENCIA',
    subtitle: 'El recorrido extendido de la espera antes de volver a La Voz Original.',
    nodes: [
      { key: 'L19', x: 17, row: 0 },
      { key: 'L20', x: 50, row: 0 },
      { key: 'L21', x: 83, row: 0 },
      { key: 'L22', x: 28, row: 1 },
      { key: 'L23', x: 72, row: 1 },
      { key: 'L24', x: 50, row: 2 },
      { key: 'L12', x: 50, row: 3, hero: true },
    ],
    rows: 4, secrets: ['S2', 'S6'],
  },
];

function journeyTargets(key){
  const level = LEVELS[key];
  if(!level) return [];
  const value = Object.prototype.hasOwnProperty.call(level, 'next') ? level.next : LEVEL_NEXT[key];
  return (Array.isArray(value) ? value : (value ? [value] : []))
    .filter(target => LEVELS[target] && !LEVELS[target].isSecret);
}

function getCampaignPredecessors(targetKey){
  const preds = [];
  for(const [srcKey, lvl] of Object.entries(LEVELS)){
    if(lvl.isSecret) continue;
    if(journeyTargets(srcKey).includes(targetKey)) preds.push(srcKey);
  }
  return preds;
}

function getSecretReturnTarget(secretKey){
  const level = LEVELS[secretKey];
  if(!level) return null;
  const value = Object.prototype.hasOwnProperty.call(level, 'next') ? level.next : LEVEL_NEXT[secretKey];
  if(Array.isArray(value)) return value[0] || null;
  return value || null;
}

function getCampaignActForKey(key){
  for(const act of CAMPAIGN_ACTS){
    if(act.nodes.some(n => n.key === key) || act.secrets.includes(key)) return act;
  }
  return CAMPAIGN_ACTS[0];
}

function getCampaignRoleMeta(key){
  const lvl = LEVELS[key];
  if(!lvl) return { id: 'main', label: 'RUTA PRINCIPAL', mark: 'N', noteVariant: 'common', accent: '#dfbf7b' };
  if(lvl.isSecret) return { id: 'secret', label: 'RECUERDO OCULTO', mark: 'S', noteVariant: 'sealed', accent: '#c792ea' };
  if(lvl.isCampaignFinal) return { id: 'final', label: 'JEFE FINAL · CIERRE', mark: '★', noteVariant: 'sealed', accent: '#f4d37c' };
  if(lvl.isBoss) return { id: 'boss', label: 'JEFE DE TRAMO', mark: '★', noteVariant: 'sealed', accent: '#d9644a' };
  if(lvl.isRoute) return { id: 'route', label: 'RUTA ALTERNA', mark: 'R', noteVariant: 'folded', accent: '#6fb3a9' };
  return { id: 'main', label: 'RUTA PRINCIPAL', mark: 'N', noteVariant: 'common', accent: '#dfbf7b' };
}

function makeMapNoteImg(variant, accent, active, alt){
  if(typeof PixelArtPack === 'undefined') return '<span class="map-note-fallback">■</span>';
  const src = PixelArtPack.noteDataURL(variant, accent, !!active);
  return '<img class="map-note-sprite" src="' + src + '" alt="' + (alt || '') + '" draggable="false">';
}

function getEmotionDisplayName(em){
  if(em === 'calma' || em === 'tristeza') return 'CALMA';
  if(em === 'miedo') return 'MIEDO';
  if(em === 'alegria') return 'ALEGRÍA';
  return 'IRA';
}

function getJourneyRanks(keys){
  const main = keys.filter(key => !LEVELS[key]?.isSecret), position = new Map(main.map((key, index) => [key, index]));
  const indegree = new Map(main.map(key => [key, 0]));
  for(const key of main) for(const target of journeyTargets(key)) if(indegree.has(target)) indegree.set(target, indegree.get(target) + 1);
  const queue = main.filter(key => indegree.get(key) === 0).sort((a, b) => position.get(a) - position.get(b)), order = [];
  while(queue.length){
    const key = queue.shift(); order.push(key);
    for(const target of journeyTargets(key)){
      if(!indegree.has(target)) continue;
      indegree.set(target, indegree.get(target) - 1);
      if(indegree.get(target) === 0){ queue.push(target); queue.sort((a, b) => position.get(a) - position.get(b)); }
    }
  }
  const rank = new Map(main.map(key => [key, 0]));
  for(const key of order) for(const target of journeyTargets(key)) if(rank.has(target)) rank.set(target, Math.max(rank.get(target), rank.get(key) + 1));
  return rank;
}

function syncCampaignSecretUnlocks(){
  const mainCompleted = Game.completedLevels.filter(k => LEVELS[k] && !LEVELS[k].isSecret).length;
  const rules = [
    ['S1', mainCompleted >= 6, 'Habitación 0 desbloqueada'],
    ['S2', Game.completedLevels.includes('L12'), 'Vacío Eterno desbloqueado'],
    ['S3', Game.completedLevels.includes('L6'), 'Andén Negativo desbloqueado'],
    ['S4', Game.completedLevels.includes('L9'), 'La Última Cinta desbloqueada'],
    ['S5', Game.completedLevels.includes('L9'), 'Raíces del Prisma desbloqueado'],
    ['S6', Game.completedLevels.includes('L12'), 'Hoyo Negro desbloqueado'],
  ];
  let changed = false;
  for(const [key, cond, msg] of rules){
    if(cond && LEVELS[key] && !Game.unlockedLevels.includes(key)){
      Game.unlockedLevels.push(key);
      if(typeof showToast === 'function') showToast('NIVEL SECRETO', msg, true);
      changed = true;
    }
  }
  if(changed && typeof saveGame === 'function') saveGame();
}

function getRecommendedCampaignNode(orderedKeys){
  const order = orderedKeys || (typeof LEVEL_SELECT_ORDER !== 'undefined' ? LEVEL_SELECT_ORDER : Object.keys(LEVELS));
  const frontierMain = order.find(k => LEVELS[k] && !LEVELS[k].isSecret && Game.unlockedLevels.includes(k) && !Game.completedLevels.includes(k));
  if(frontierMain) return frontierMain;
  const frontierSecret = order.find(k => LEVELS[k] && LEVELS[k].isSecret && Game.unlockedLevels.includes(k) && !Game.completedLevels.includes(k));
  if(frontierSecret) return frontierSecret;
  if(Game.levelKey && LEVELS[Game.levelKey] && Game.unlockedLevels.includes(Game.levelKey)) return Game.levelKey;
  return 'L1';
}

function getNodeUnlockRequirementText(key){
  const lvl = LEVELS[key];
  if(!lvl) return 'Completa el tramo anterior para abrir esta estación.';
  if(lvl.isSecret){
    const anchor = CAMPAIGN_SECRET_ANCHORS[key];
    return anchor && LEVELS[anchor]
      ? 'Recuerdo oculto ligado a ' + LEVELS[anchor].name + ' (' + anchor + ').'
      : 'Recuerdo oculto por descubrir durante la campaña.';
  }
  const preds = getCampaignPredecessors(key);
  if(preds.length === 0) return 'Estación inicial del recorrido.';
  if(preds.length === 1){
    const pk = preds[0];
    return 'Completa ' + (LEVELS[pk]?.name || pk) + ' (' + pk + ') para desbloquear.';
  }
  const names = preds.map(pk => (LEVELS[pk]?.name || pk) + ' (' + pk + ')');
  return 'Completa cualquiera de: ' + names.join(' o ') + '.';
}

function attemptEnterCampaignNode(key, triggerEl){
  if(!LEVELS[key]) return false;
  // Guardia estricta de progresión: nunca permitir abrir un nivel bloqueado.
  if(!Game.unlockedLevels.includes(key)){
    Audio.sfx('menuBack');
    if(triggerEl){
      triggerEl.classList.remove('cmap-locked-shake');
      void triggerEl.offsetWidth;
      triggerEl.classList.add('cmap-locked-shake');
    }
    if(typeof showToast === 'function'){
      showToast('ESTACIÓN CERRADA', getNodeUnlockRequirementText(key));
    }
    return false;
  }
  Audio.init(); Audio.resume(); Audio.sfx('menuSelect');
  Game.secretReturnLevel = null;
  Game.secretReturnOptions = null;
  startLevel(key);
  return true;
}

function highlightCampaignEdges(board, focusedKey){
  if(!board) return;
  const paths = board.querySelectorAll('.world-map-links path');
  paths.forEach(p => {
    const isOut = p.dataset.from === focusedKey;
    const isIn = p.dataset.to === focusedKey;
    p.classList.toggle('edge-out', isOut);
    p.classList.toggle('edge-in', isIn);
    p.classList.toggle('edge-dim', Boolean(focusedKey) && !isOut && !isIn);
  });
}

function showLevelSelect(preserveFilter){
  hideAllOverlays();
  Audio.startMusic('menu');
  const screen = document.getElementById('levelSelect');
  const grid = document.getElementById('levelGrid');
  if(!screen || !grid) return;

  syncCampaignSecretUnlocks();
  if(!preserveFilter){
    _campaignActFilter = 'all';
    _campaignFocusedKey = null;
  }

  const keys = (typeof LEVEL_SELECT_ORDER !== 'undefined' ? LEVEL_SELECT_ORDER : Object.keys(LEVELS))
    .filter((k, i, list) => LEVELS[k] && list.indexOf(k) === i);
  const mainKeys = keys.filter(k => !LEVELS[k].isSecret);
  const secretKeys = keys.filter(k => LEVELS[k].isSecret);
  const unlockedSecrets = secretKeys.filter(k => Game.unlockedLevels.includes(k));
  const completedMain = mainKeys.filter(k => Game.completedLevels.includes(k)).length;
  const completedBosses = mainKeys.filter(k => LEVELS[k].isBoss && Game.completedLevels.includes(k)).length;
  const totalBosses = mainKeys.filter(k => LEVELS[k].isBoss).length;
  const completedSecrets = secretKeys.filter(k => Game.completedLevels.includes(k)).length;
  const totalKeepsakes = keys.filter(k => LEVELS[k].keepsakeName).length;
  const foundKeepsakes = keys.filter(k => LEVELS[k].keepsakeName && (Game.keepsakesFound || []).some(x => x.startsWith(k + ':'))).length;
  const recommendedKey = getRecommendedCampaignNode(keys);

  // Actualizar barra de resumen en el encabezado
  const summaryEl = document.getElementById('campaignSummary');
  if(summaryEl){
    const pct = Math.round((completedMain / Math.max(1, mainKeys.length)) * 100);
    summaryEl.innerHTML =
      '<div class="cmap-stat"><span>CAMPAÑA</span><strong>' + completedMain + '/' + mainKeys.length + '</strong></div>' +
      '<div class="cmap-stat"><span>JEFES</span><strong>' + completedBosses + '/' + totalBosses + '</strong></div>' +
      '<div class="cmap-stat"><span>SECRETOS</span><strong>' + unlockedSecrets.length + '/' + secretKeys.length + '</strong></div>' +
      '<div class="cmap-stat"><span>RELIQUIAS</span><strong>' + foundKeepsakes + '/' + totalKeepsakes + '</strong></div>' +
      '<div class="cmap-progress-track" aria-label="Progreso de campaña ' + pct + '%"><div class="cmap-progress-fill" style="width:' + pct + '%"></div></div>';
  }
  const subEl = document.getElementById('levelSelectSubtitle');
  if(subEl){
    const recLvl = LEVELS[recommendedKey];
    subEl.textContent = recLvl
      ? 'SIGUIENTE DESTINO: ' + recLvl.name + ' (' + recommendedKey + ') · ' + completedSecrets + '/' + secretKeys.length + ' SECRETOS COMPLETADOS'
      : 'RECORRIDO POR EL ANDÉN CERO';
  }

  // Contenedor principal del mapa (conserva id="levelGrid" para compatibilidad)
  const shell = document.createElement('div');
  shell.id = 'levelGrid';
  shell.className = 'world-map cmap-workspace';
  shell.setAttribute('role', 'region');
  shell.setAttribute('aria-label', 'Mapa interactivo de campaña');

  // Barra de filtros por tramo + botón de orientación
  const toolbar = document.createElement('div');
  toolbar.className = 'cmap-toolbar';
  const tabsWrap = document.createElement('div');
  tabsWrap.className = 'cmap-act-tabs';
  tabsWrap.setAttribute('role', 'tablist');
  tabsWrap.setAttribute('aria-label', 'Filtrar por tramo de campaña');

  const actTabs = [{ id: 'all', label: 'TODO EL VIAJE', count: completedMain + '/' + mainKeys.length }]
    .concat(CAMPAIGN_ACTS.map(a => {
      const done = a.nodes.filter(n => Game.completedLevels.includes(n.key)).length;
      return { id: a.id, label: a.short, count: done + '/' + a.nodes.length };
    }));

  actTabs.forEach((tab, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cmap-tab' + (_campaignActFilter === tab.id ? ' active' : '');
    btn.dataset.actFilter = tab.id;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(_campaignActFilter === tab.id));
    btn.innerHTML = '<span>' + tab.label + '</span><small>' + tab.count + '</small>';
    btn.title = 'Tecla ' + (idx + 1) + ': ver ' + tab.label;
    btn.addEventListener('click', () => {
      if(_campaignActFilter === tab.id) return;
      _campaignActFilter = tab.id;
      Audio.sfx('menu');
      showLevelSelect(true);
    });
    tabsWrap.appendChild(btn);
  });

  const jumpBtn = document.createElement('button');
  jumpBtn.type = 'button';
  jumpBtn.className = 'cmap-jump-current';
  jumpBtn.id = 'btnJumpCurrentNode';
  jumpBtn.textContent = '● IR AL ACTUAL [G]';
  toolbar.append(tabsWrap, jumpBtn);
  shell.appendChild(toolbar);

  // Leyenda clara con sprites pixel-art de notas/papeles (sin triángulos ni rombos genéricos)
  const legend = document.createElement('div');
  legend.className = 'cmap-legend';
  legend.setAttribute('aria-label', 'Leyenda del mapa');
  [
    ['current',   'common', '#f4d37c', true,  'Siguiente'],
    ['available', 'common', '#dfbf7b', false, 'Nota principal'],
    ['route',     'folded', '#6fb3a9', false, 'Hoja alterna'],
    ['boss',      'sealed', '#d9644a', true,  'Carta de jefe'],
    ['completed', 'torn',   '#76a496', false, 'Completado'],
    ['secret',    'sealed', '#c792ea', false, 'Documento secreto'],
  ].forEach(([cls, variant, accent, active, label]) => {
    const item = document.createElement('span');
    item.className = 'cmap-legend-item ' + cls;
    item.innerHTML = makeMapNoteImg(variant, accent, active, '') + '<span>' + label + '</span>';
    legend.appendChild(item);
  });
  shell.appendChild(legend);

  // Cuerpo dividido: Izquierda (tablero topológico scrollable) + Derecha (panel inspector)
  const split = document.createElement('div');
  split.className = 'cmap-split';

  const boardViewport = document.createElement('div');
  boardViewport.className = 'cmap-board-viewport';

  const board = document.createElement('div');
  board.className = 'world-map-board cmap-board';
  board.setAttribute('role', 'group');
  board.setAttribute('aria-label', 'Grafo de estaciones y bifurcaciones');

  const detailPanel = document.createElement('aside');
  detailPanel.className = 'cmap-detail';
  detailPanel.id = 'campaignDetail';
  detailPanel.setAttribute('aria-live', 'polite');

  const visibleActs = _campaignActFilter === 'all'
    ? CAMPAIGN_ACTS
    : CAMPAIGN_ACTS.filter(a => a.id === _campaignActFilter);

  const ROW_STEP = 112;
  const HEADER_H = _campaignActFilter === 'all' ? 52 : 84;
  const ACT_PAD_BOTTOM = 26;
  const ACT_GAP = 18;

  // Función para actualizar el panel inspector con el nodo enfocado
  const renderDetail = (key) => {
    const lvl = LEVELS[key];
    if(!lvl) return;
    _campaignFocusedKey = key;
    board.querySelectorAll('.world-map-node.selected-node').forEach(el => el.classList.remove('selected-node'));
    const activeNode = board.querySelector(`.world-map-node[data-level-key="${key}"]`);
    if(activeNode) activeNode.classList.add('selected-node');
    highlightCampaignEdges(board, key);

    const unlocked = Game.unlockedLevels.includes(key);
    const completed = Game.completedLevels.includes(key);
    const isCurrent = key === recommendedKey;
    const role = getCampaignRoleMeta(key);
    const act = getCampaignActForKey(key);
    const preds = lvl.isSecret
      ? (CAMPAIGN_SECRET_ANCHORS[key] ? [CAMPAIGN_SECRET_ANCHORS[key]] : [])
      : getCampaignPredecessors(key);
    const outs = lvl.isSecret
      ? (getSecretReturnTarget(key) ? [getSecretReturnTarget(key)] : [])
      : journeyTargets(key);
    const bestSec = Game.bestTimes && Game.bestTimes[key];
    const hasKeepsake = lvl.keepsakeName && (Game.keepsakesFound || []).some(x => x.startsWith(key + ':'));

    let statusText = 'BLOQUEADO', statusCls = 'locked';
    if(completed){ statusText = 'COMPLETADO ✓'; statusCls = 'completed'; }
    else if(isCurrent && unlocked){ statusText = 'SIGUIENTE DESTINO'; statusCls = 'current'; }
    else if(unlocked){ statusText = 'DISPONIBLE'; statusCls = 'available'; }

    detailPanel.innerHTML = '';

    const head = document.createElement('div');
    head.className = 'cmap-detail-head';
    head.innerHTML =
      '<div class="cmap-detail-badges">' +
        '<span class="cmap-badge role-' + role.id + '">' + makeMapNoteImg(role.noteVariant || 'common', role.accent || '#dfbf7b', true, '') + ' ' + role.label + '</span>' +
        '<span class="cmap-badge status-' + statusCls + '">' + statusText + '</span>' +
      '</div>' +
      '<div class="cmap-detail-kicker">' + key + ' · TRAMO ' + act.roman + ' · ' + getEmotionDisplayName(lvl.emotion) + '</div>' +
      '<h3 class="cmap-detail-title"></h3>' +
      '<p class="cmap-detail-sub"></p>';
    head.querySelector('.cmap-detail-title').textContent = lvl.name;
    head.querySelector('.cmap-detail-sub').textContent = lvl.subtitle || 'Estación del Andén Cero';
    detailPanel.appendChild(head);

    // Metadatos del nivel (reliquia, tiempo, retorno de secreto)
    const metaBox = document.createElement('div');
    metaBox.className = 'cmap-detail-meta';
    const metaRows = [];
    if(lvl.keepsakeName){
      metaRows.push(['RELIQUIA', hasKeepsake ? lvl.keepsakeName + ' (hallada)' : 'Pendiente de encontrar']);
    }
    if(typeof bestSec === 'number' && bestSec > 0 && typeof formatLevelTime === 'function'){
      metaRows.push(['MEJOR TIEMPO', formatLevelTime(bestSec)]);
    }
    if(lvl.isSecret){
      const retKey = getSecretReturnTarget(key);
      const retLabel = retKey && LEVELS[retKey]
        ? LEVELS[retKey].name + ' (' + retKey + ') — o la bifurcación de origen'
        : 'Regresa al mapa de campaña';
      metaRows.push(['RETORNO', retLabel]);
    } else if(outs.length > 1){
      metaRows.push(['BIFURCACIÓN', 'Abre ' + outs.length + ' caminos opcionales al completar']);
    } else if(lvl.isCampaignFinal){
      metaRows.push(['CIERRE', 'Final de la campaña principal']);
    }
    metaRows.forEach(([kLabel, val]) => {
      const row = document.createElement('div');
      row.className = 'cmap-meta-row';
      const sk = document.createElement('span'); sk.textContent = kLabel;
      const sv = document.createElement('strong'); sv.textContent = val;
      row.append(sk, sv);
      metaBox.appendChild(row);
    });
    if(metaRows.length) detailPanel.appendChild(metaBox);

    // Conexiones reales del grafo ("VIENE DE" y "LLEVA A")
    const connBox = document.createElement('div');
    connBox.className = 'cmap-detail-conns';
    const addConnGroup = (heading, list, emptyText) => {
      const group = document.createElement('div');
      group.className = 'cmap-conn-group';
      const h = document.createElement('div');
      h.className = 'cmap-conn-label';
      h.textContent = heading;
      group.appendChild(h);
      if(!list.length){
        const empty = document.createElement('span');
        empty.className = 'cmap-conn-empty';
        empty.textContent = emptyText;
        group.appendChild(empty);
      } else {
        const pills = document.createElement('div');
        pills.className = 'cmap-conn-pills';
        list.forEach(tk => {
          const tl = LEVELS[tk];
          if(!tl) return;
          const pill = document.createElement('button');
          pill.type = 'button';
          pill.className = 'cmap-conn-pill' + (Game.unlockedLevels.includes(tk) ? '' : ' locked');
          pill.textContent = tk + ' · ' + tl.name;
          pill.addEventListener('click', () => focusCampaignKey(tk));
          pills.appendChild(pill);
        });
        group.appendChild(pills);
      }
      connBox.appendChild(group);
    };
    addConnGroup(lvl.isSecret ? 'ANCLADO A' : 'VIENE DE', preds, 'Inicio del viaje');
    addConnGroup(
      lvl.isSecret ? 'RETORNA A' : (outs.length > 1 ? 'BIFURCACIÓN HACIA (' + outs.length + ')' : 'LLEVA A'),
      outs,
      lvl.isCampaignFinal ? 'Desenlace de la campaña' : (lvl.isSecret ? 'Mapa de campaña' : 'Fin de tramo')
    );
    detailPanel.appendChild(connBox);

    // Acción principal o explicación de bloqueo
    const actionWrap = document.createElement('div');
    actionWrap.className = 'cmap-detail-actions';
    if(unlocked){
      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'btn cmap-play-btn';
      playBtn.id = 'btnCampaignPlay';
      playBtn.textContent = completed ? 'REJUGAR ESTACIÓN [ENTER]' : 'ENTRAR AL ANDÉN [ENTER]';
      playBtn.addEventListener('click', () => attemptEnterCampaignNode(key, playBtn));
      actionWrap.appendChild(playBtn);
    } else {
      const lockNote = document.createElement('p');
      lockNote.className = 'cmap-lock-note';
      lockNote.textContent = getNodeUnlockRequirementText(key);
      const lockedBtn = document.createElement('button');
      lockedBtn.type = 'button';
      lockedBtn.className = 'btn secondary cmap-play-btn';
      lockedBtn.disabled = true;
      lockedBtn.textContent = 'ESTACIÓN BLOQUEADA';
      actionWrap.append(lockNote, lockedBtn);
    }
    detailPanel.appendChild(actionWrap);

    const hint = document.createElement('p');
    hint.className = 'cmap-controls-hint';
    hint.textContent = 'Flechas / WASD: mover · ENTER: entrar · 1-6: tramo · G: ir al actual · ESC: salir';
    detailPanel.appendChild(hint);
  };

  // Enfoque programático a cualquier nodo (cambia filtro a 'all' si el destino está en otro tramo)
  const focusCampaignKey = (targetKey) => {
    let el = board.querySelector(`.world-map-node[data-level-key="${targetKey}"]`);
    if(!el && _campaignActFilter !== 'all'){
      _campaignActFilter = 'all';
      _campaignFocusedKey = targetKey;
      showLevelSelect(true);
      return;
    }
    if(el){
      el.focus({ preventScroll: false });
      el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
      renderDetail(targetKey);
    }
  };

  jumpBtn.addEventListener('click', () => focusCampaignKey(recommendedKey));

  // Construcción de nodos y tramos topológicos
  let curTop = 14;
  visibleActs.forEach(act => {
    const actSecrets = act.secrets.filter(sk => LEVELS[sk] && Game.unlockedLevels.includes(sk));
    const secretRows = actSecrets.length > 0 ? 1 : 0;
    const actHeight = HEADER_H + (act.rows + secretRows) * ROW_STEP + ACT_PAD_BOTTOM;
    const doneInAct = act.nodes.filter(n => Game.completedLevels.includes(n.key)).length;

    const section = document.createElement('section');
    section.className = 'world-map-biome cmap-act emotion-' + act.emotion;
    section.dataset.act = act.id;
    section.style.top = curTop + 'px';
    section.style.height = actHeight + 'px';
    section.setAttribute('aria-label', 'Tramo ' + act.roman + ': ' + act.title);

    const header = document.createElement('div');
    header.className = 'cmap-act-header';
    header.innerHTML =
      '<div class="cmap-act-title-wrap">' +
        '<span class="cmap-act-num">TRAMO ' + act.roman + '</span>' +
        '<h3>' + act.title + '</h3>' +
        '<span class="cmap-act-em em-' + act.emotion + '">' + act.emotionLabel + '</span>' +
      '</div>' +
      '<span class="cmap-act-count">' + doneInAct + '/' + act.nodes.length + '</span>';
    section.appendChild(header);

    // En vista filtrada de un solo tramo, mostrar contexto de entrada/salida hacia tramos vecinos
    if(_campaignActFilter !== 'all'){
      const actKeysSet = new Set(act.nodes.map(n => n.key));
      const inLinks = [...new Set(act.nodes.flatMap(n => getCampaignPredecessors(n.key)).filter(k => !actKeysSet.has(k)))];
      const outLinks = [...new Set(act.nodes.flatMap(n => journeyTargets(n.key)).filter(k => !actKeysSet.has(k)))];
      if(inLinks.length || outLinks.length){
        const ctxBar = document.createElement('div');
        ctxBar.className = 'cmap-act-context';
        if(inLinks.length){
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'cmap-ctx-link';
          b.textContent = '← Viene de: ' + inLinks.map(k => k + ' ' + LEVELS[k].name).join(' · ');
          b.addEventListener('click', () => focusCampaignKey(inLinks[0]));
          ctxBar.appendChild(b);
        }
        if(outLinks.length){
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'cmap-ctx-link';
          b.textContent = 'Continúa en: ' + outLinks.map(k => k + ' ' + LEVELS[k].name).join(' · ') + ' →';
          b.addEventListener('click', () => focusCampaignKey(outLinks[0]));
          ctxBar.appendChild(b);
        }
        section.appendChild(ctxBar);
      }
    }

    board.appendChild(section);

    const createNodeCard = (key, xPct, yPx, extra = {}) => {
      const lvl = LEVELS[key];
      const unlocked = Game.unlockedLevels.includes(key);
      const completed = Game.completedLevels.includes(key);
      const isCurrent = key === recommendedKey;
      const role = getCampaignRoleMeta(key);
      const outs = lvl.isSecret ? [] : journeyTargets(key);
      const hasKeepsake = lvl.keepsakeName && (Game.keepsakesFound || []).some(x => x.startsWith(key + ':'));

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'lvl-card world-map-node cmap-node role-' + role.id;
      card.dataset.levelKey = key;
      card.dataset.act = act.id;
      card.dataset.mapX = String(xPct);
      card.dataset.mapY = String(yPx);
      if(extra.hero) card.classList.add('hero-final');
      if(lvl.isBoss) card.classList.add('boss');
      if(lvl.isSecret){
        card.classList.add('secret');
        if(CAMPAIGN_SECRET_ANCHORS[key]) card.dataset.mapAnchor = CAMPAIGN_SECRET_ANCHORS[key];
      }
      if(lvl.isRoute) card.classList.add('route');
      if(!unlocked) card.classList.add('locked');
      if(completed) card.classList.add('completed');
      if(isCurrent && unlocked) card.classList.add('current');

      card.style.setProperty('--map-x', xPct + '%');
      card.style.setProperty('--map-y', yPx + 'px');

      const noteVariant = !unlocked ? 'torn' : (completed ? 'folded' : (role.noteVariant || 'common'));
      const noteAccent = !unlocked ? '#556373' : (completed ? '#76a496' : (isCurrent ? '#f4d37c' : role.accent));
      const noteBadgeHtml = makeMapNoteImg(noteVariant, noteAccent, isCurrent && unlocked, '');
      const statusBadge = completed ? '<span class="map-note-check" aria-hidden="true">✓</span>' : (!unlocked ? '<span class="map-note-lock" aria-hidden="true">×</span>' : '');
      const tags = [];
      if(lvl.isCampaignFinal) tags.push('<span class="cmap-chip final">FINAL</span>');
      else if(lvl.isBoss) tags.push('<span class="cmap-chip boss">JEFE</span>');
      else if(lvl.isSecret) tags.push('<span class="cmap-chip secret">SECRETO</span>');
      else if(lvl.isRoute) tags.push('<span class="cmap-chip route">ALTERNA</span>');
      if(outs.length > 1) tags.push('<span class="cmap-chip fork">⇄ ' + outs.length + ' RUTAS</span>');
      if(lvl.keepsakeName) tags.push('<span class="cmap-chip relic' + (hasKeepsake ? ' found' : '') + '">' + makeMapNoteImg(hasKeepsake ? 'sealed' : 'torn', hasKeepsake ? '#f4d37c' : '#8fa3b4', hasKeepsake, '') + '</span>');

      card.innerHTML =
        '<span class="lvl-mark cmap-mark cmap-note-mark" aria-hidden="true">' + noteBadgeHtml + statusBadge + '</span>' +
        '<span class="lvl-copy cmap-node-copy">' +
          '<span class="cmap-node-top"><span class="lvl-num">' + key + '</span><span class="cmap-chips">' + tags.join('') + '</span></span>' +
          '<span class="lvl-name"></span>' +
        '</span>';
      card.querySelector('.lvl-name').textContent = lvl.name;

      const ariaStatus = !unlocked ? 'bloqueado' : (completed ? 'completado' : (isCurrent ? 'siguiente destino disponible' : 'disponible'));
      card.setAttribute('aria-label', key + ' ' + lvl.name + ', ' + role.label.toLowerCase() + ', ' + ariaStatus);
      card.setAttribute('aria-disabled', String(!unlocked));

      card.addEventListener('focus', () => {
        renderDetail(key);
        card.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
      });
      card.addEventListener('mouseenter', () => renderDetail(key));
      card.addEventListener('click', () => {
        renderDetail(key);
        attemptEnterCampaignNode(key, card);
      });

      board.appendChild(card);
      return card;
    };

    act.nodes.forEach(n => {
      if(!LEVELS[n.key]) return;
      const yPx = curTop + HEADER_H + 54 + n.row * ROW_STEP;
      createNodeCard(n.key, n.x, yPx, { hero: !!n.hero });
    });

    // Bolsillo lateral de secretos revelados (nunca revela secretos bloqueados)
    if(actSecrets.length > 0){
      const secY = curTop + HEADER_H + 54 + act.rows * ROW_STEP;
      const secDivider = document.createElement('div');
      secDivider.className = 'cmap-secret-band';
      secDivider.style.top = (secY - 46) + 'px';
      secDivider.textContent = 'DOCUMENTOS SECRETOS DESCUBIERTOS';
      board.appendChild(secDivider);
      actSecrets.forEach((sk, i) => {
        const sx = actSecrets.length === 1 ? 50 : (i === 0 ? 31 : 69);
        createNodeCard(sk, sx, secY + 4);
      });
    }

    curTop += actHeight + ACT_GAP;
  });

  // Nota discreta sobre secretos aún sin descubrir (sin spoilers)
  const hiddenSecretCount = secretKeys.length - unlockedSecrets.length;
  if(hiddenSecretCount > 0){
    const mysteryBar = document.createElement('div');
    mysteryBar.className = 'cmap-mystery-bar';
    mysteryBar.style.top = curTop + 'px';
    mysteryBar.textContent = 'Quedan ' + hiddenSecretCount + ' documentos ocultos por revelar avanzando en la campaña.';
    board.appendChild(mysteryBar);
    curTop += 46;
  }

  board.style.height = (curTop + 12) + 'px';
  board.style.setProperty('--world-map-height', (curTop + 12) + 'px');

  // Navegación por teclado unificada (Flechas/WASD, Enter, 1-6, G/Home, Esc)
  if(!screen.dataset.cmapKeyBound){
    screen.addEventListener('keydown', event => {
      if(!screen.classList.contains('show')) return;
      if(event.key === 'Escape'){
        event.preventDefault();
        Audio.playUi('back');
        showMainMenu();
        return;
      }
      if(event.key >= '1' && event.key <= '6'){
        const tabIdx = Number(event.key) - 1;
        const tabIds = ['all', '1', '2', '3', '4', '5'];
        const targetFilter = tabIds[tabIdx];
        if(targetFilter && _campaignActFilter !== targetFilter){
          event.preventDefault();
          _campaignActFilter = targetFilter;
          Audio.sfx('menu');
          showLevelSelect(true);
        }
        return;
      }
      if(event.key === 'Home' || event.key.toLowerCase() === 'g'){
        event.preventDefault();
        const jb = document.getElementById('btnJumpCurrentNode');
        if(jb) jb.click();
        return;
      }
      const deltaMap = {
        ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
        KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1],
      };
      const delta = deltaMap[event.key] || deltaMap[event.code];
      if(!delta) return;
      const curBoard = screen.querySelector('.cmap-board');
      if(!curBoard) return;
      const nodes = [...curBoard.querySelectorAll('.world-map-node')];
      if(!nodes.length) return;
      const current = document.activeElement?.closest?.('.world-map-node')
        || curBoard.querySelector('.world-map-node.selected-node')
        || nodes[0];
      const cx = Number(current.dataset.mapX);
      const cy = Number(current.dataset.mapY);
      let best = null, bestScore = Infinity;
      nodes.forEach(cand => {
        if(cand === current) return;
        const dx = (Number(cand.dataset.mapX) - cx) / 28;
        const dy = (Number(cand.dataset.mapY) - cy) / 96;
        const forward = dx * delta[0] + dy * delta[1];
        if(forward <= 0.08) return;
        const side = Math.abs(dx * delta[1] - dy * delta[0]);
        const score = forward + side * 2.1;
        if(score < bestScore){ best = cand; bestScore = score; }
      });
      if(best){
        event.preventDefault();
        best.focus();
      }
    });
    screen.dataset.cmapKeyBound = 'true';
  }

  boardViewport.appendChild(board);
  split.append(boardViewport, detailPanel);
  shell.appendChild(split);

  grid.replaceWith(shell);
  screen.classList.add('show');
  screen.scrollTop = 0;

  if(_journeyResizeObserver){ _journeyResizeObserver.disconnect(); _journeyResizeObserver = null; }
  const refreshJourney = () => {
    drawJourneyLinks(board);
    highlightCampaignEdges(board, _campaignFocusedKey);
  };

  const initialKey = (_campaignFocusedKey && board.querySelector(`.world-map-node[data-level-key="${_campaignFocusedKey}"]`))
    ? _campaignFocusedKey
    : (board.querySelector(`.world-map-node[data-level-key="${recommendedKey}"]`) ? recommendedKey : board.querySelector('.world-map-node')?.dataset.levelKey);

  if(initialKey) renderDetail(initialKey);

  requestAnimationFrame(() => requestAnimationFrame(() => {
    refreshJourney();
    const focusEl = initialKey
      ? board.querySelector(`.world-map-node[data-level-key="${initialKey}"]`)
      : board.querySelector('.world-map-node');
    if(focusEl){
      focusEl.focus({ preventScroll: true });
      if(initialKey !== 'L1' && _campaignActFilter === 'all'){
        focusEl.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'auto' });
      }
    }
    if('ResizeObserver' in window){
      _journeyResizeObserver = new ResizeObserver(refreshJourney);
      _journeyResizeObserver.observe(board);
    }
  }));
}

// Dibuja los enlaces SVG estrictamente a partir del grafo real (LEVELS[k].next / LEVEL_NEXT).
// Incluye flechas direccionales, carriles expresos dedicados para atajos largos (L11→L12, L14→L12)
// y estilos diferenciados para completado, disponible, ruta alterna, bloqueado y secreto.
function drawJourneyLinks(map){
  if(!map?.isConnected) return;
  map.querySelector('.journey-links, .world-map-links')?.remove();
  const mapRect = map.getBoundingClientRect();
  const width = Math.max(map.scrollWidth, mapRect.width);
  const height = Math.max(map.scrollHeight, mapRect.height);
  if(!width || !height) return;

  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'world-map-links');
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('width', String(width));
  svg.setAttribute('height', String(height));
  svg.setAttribute('aria-hidden', 'true');

  // Remaches analógicos de latón en extremos de vía (reemplaza triángulos SVG)
  const defs = document.createElementNS(ns, 'defs');
  [
    ['arrow-open', '#dfbf7b'],
    ['arrow-done', '#76a496'],
    ['arrow-alt', '#97afa6'],
    ['arrow-locked', '#4e5d62'],
    ['arrow-secret', '#a796c2'],
  ].forEach(([id, color]) => {
    const marker = document.createElementNS(ns, 'marker');
    marker.setAttribute('id', id);
    marker.setAttribute('viewBox', '0 0 10 10');
    marker.setAttribute('refX', '5');
    marker.setAttribute('refY', '5');
    marker.setAttribute('markerWidth', '6');
    marker.setAttribute('markerHeight', '6');
    const pinOuter = document.createElementNS(ns, 'rect');
    pinOuter.setAttribute('x', '1'); pinOuter.setAttribute('y', '1');
    pinOuter.setAttribute('width', '8'); pinOuter.setAttribute('height', '8');
    pinOuter.setAttribute('fill', '#141824');
    const pinInner = document.createElementNS(ns, 'rect');
    pinInner.setAttribute('x', '2.5'); pinInner.setAttribute('y', '2.5');
    pinInner.setAttribute('width', '5'); pinInner.setAttribute('height', '5');
    pinInner.setAttribute('fill', color);
    marker.appendChild(pinOuter);
    marker.appendChild(pinInner);
    defs.appendChild(marker);
  });
  svg.appendChild(defs);

  const edges = [];
  for(const [sourceKey, level] of Object.entries(LEVELS)){
    if(level.isSecret) continue;
    const targets = journeyTargets(sourceKey);
    for(const targetKey of targets){
      edges.push({ sourceKey, targetKey, secret: false, isRouteEdge: Boolean(LEVELS[targetKey]?.isRoute || level.isRoute) });
    }
  }
  map.querySelectorAll('.world-map-node.secret[data-map-anchor]').forEach(node => {
    edges.push({ sourceKey: node.dataset.mapAnchor, targetKey: node.dataset.levelKey, secret: true, isRouteEdge: false });
  });

  const edgePoint = (cx, cy, rect, tx, ty) => {
    const vx = tx - cx, vy = ty - cy;
    if(!vx && !vy) return { x: cx, y: cy };
    const scale = Math.min((rect.width / 2 + 2) / Math.max(Math.abs(vx), 0.001), (rect.height / 2 + 2) / Math.max(Math.abs(vy), 0.001));
    return { x: cx + vx * scale, y: cy + vy * scale };
  };

  edges.forEach(({ sourceKey, targetKey, secret, isRouteEdge }) => {
    const source = map.querySelector(`[data-level-key="${sourceKey}"]`);
    const target = map.querySelector(`[data-level-key="${targetKey}"]`);
    if(!source || !target) return;
    const a = source.getBoundingClientRect(), b = target.getBoundingClientRect();
    if(!a.width || !b.width) return;

    const x1 = a.left - mapRect.left + a.width / 2, y1 = a.top - mapRect.top + a.height / 2;
    const x2 = b.left - mapRect.left + b.width / 2, y2 = b.top - mapRect.top + b.height / 2;
    const dx = x2 - x1, dy = y2 - y1;
    let d;

    // Carriles expresos exteriores para saltos de varios tramos (L11→L12 y L14→L12)
    // Nunca cruzan sobre tarjetas intermedias (L19–L24).
    if(!secret && targetKey === 'L12' && (sourceKey === 'L11' || sourceKey === 'L14')){
      const railX = sourceKey === 'L14' ? width - 16 : width - 30;
      const sx = sourceKey === 'L14' ? (a.right - mapRect.left + 2) : x1;
      const sy = sourceKey === 'L14' ? y1 : (a.bottom - mapRect.top + 2);
      const tx = b.right - mapRect.left + 2;
      const ty = y2 + (sourceKey === 'L14' ? 8 : -8);
      if(sourceKey === 'L14'){
        d = `M ${sx} ${sy} H ${railX - 10} Q ${railX} ${sy}, ${railX} ${sy + 12} V ${ty - 12} Q ${railX} ${ty}, ${railX - 10} ${ty} H ${tx}`;
      } else {
        const dropY = sy + 20;
        d = `M ${sx} ${sy} V ${dropY} H ${railX - 10} Q ${railX} ${dropY}, ${railX} ${dropY + 12} V ${ty - 12} Q ${railX} ${ty}, ${railX - 10} ${ty} H ${tx}`;
      }
    } else if(secret){
      // Enlaces secretos enrutados limpiamente por el margen derecho del tramo
      // para nunca cruzar por detrás de tarjetas intermedias (p. ej. L17/L18).
      const railX = width - 48;
      const sx = a.right - mapRect.left + 2;
      const sy = y1 + 8;
      const bandY = b.top - mapRect.top - 16;
      const ty = b.top - mapRect.top - 2;
      d = `M ${sx} ${sy} H ${railX - 8} Q ${railX} ${sy}, ${railX} ${sy + 10} V ${bandY - 10} Q ${railX} ${bandY}, ${railX - 10} ${bandY} H ${x2 + 10} Q ${x2} ${bandY}, ${x2} ${bandY + 8} V ${ty}`;
    } else if(Math.abs(dy) < 16){
      // Conexión horizontal directa en la misma fila
      const from = edgePoint(x1, y1, a, x2, y2);
      const to = edgePoint(x2, y2, b, x1, y1);
      d = `M ${from.x} ${from.y} L ${to.x} ${to.y}`;
    } else if(Math.abs(dx) < 16){
      // Conexión vertical directa en la misma columna
      const from = edgePoint(x1, y1, a, x2, y2);
      const to = edgePoint(x2, y2, b, x1, y1);
      d = `M ${from.x} ${from.y} L ${to.x} ${to.y}`;
    } else {
      // Curva vertical suave (sale por abajo del origen y entra por arriba del destino)
      const sy = a.bottom - mapRect.top + 2;
      const ty = b.top - mapRect.top - 2;
      const midY = sy + (ty - sy) * 0.52;
      d = `M ${x1} ${sy} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${ty}`;
    }

    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', d);

    let cls = 'world-map-link';
    let markerId = 'arrow-open';
    if(secret){
      cls += ' secret-link';
      markerId = 'arrow-secret';
    } else if(Game.completedLevels.includes(sourceKey) && Game.completedLevels.includes(targetKey)){
      cls += ' completed';
      markerId = 'arrow-done';
    } else if(!Game.unlockedLevels.includes(targetKey)){
      cls += ' route-locked';
      markerId = 'arrow-locked';
    } else if(isRouteEdge){
      cls += ' route-alt';
      markerId = 'arrow-alt';
    }

    path.setAttribute('class', cls);
    path.setAttribute('marker-end', `url(#${markerId})`);
    path.dataset.from = sourceKey;
    path.dataset.to = targetKey;
    svg.appendChild(path);
  });

  map.prepend(svg);
}

// Lanza un nivel concreto: oculta menús, muestra HUD y carga el nivel.
function startLevel(key){
  hideAllOverlays();
  document.getElementById('hud').style.display = 'flex';
  Game.state = 'playing';
  Player.levelDeaths = 0;
  Player2.levelDeaths = 0;
  loadLevel(key);
}

// Pausa la partida y muestra el menú de pausa con estado actual y controles agrupados.
function pauseGame(){
  if(Game.state !== 'playing') return;
  Game.state = 'paused';
  if(typeof updateComboHUD === 'function') updateComboHUD();
  const statusEl = document.getElementById('pauseStatusLine');
  if(statusEl){
    const lvlName = (Game.currentLevel && Game.currentLevel.name) ? Game.currentLevel.name.toUpperCase() : 'ANDÉN CERO';
    const keyTag = Game.levelKey ? ' (' + Game.levelKey + ')' : '';
    const frags = (Game.fragmentsCollected || 0) + '/' + (Game.fragmentsTotal || 0);
    const stars = Math.floor(Game.memoryPoints || 0);
    statusEl.textContent = lvlName + keyTag + '  ·  FRAGMENTOS ' + frags + '  ·  ★ ' + stars;
  }
  renderPauseControls();
  document.getElementById('pauseScreen').classList.add('show');
  Audio.playUi('confirm');
}

function renderPauseControls(){
  const host=document.getElementById('pauseControls'); if(!host) return;
  host.innerHTML='';
  const moveActions = [
    ['left','Izquierda'], ['right','Derecha'],
    ['jump','Saltar'], ['crouch','Agacharse'],
    ['dash','Dash'], ['interact','Interactuar / Hablar'],
  ];
  const emoActions = [
    ['emotion1','Ira (Brasa)'], ['emotion2','Calma (Marea)'],
    ['emotion3','Miedo (Voltaje)'], ['emotion4','Alegría (Brisa)'],
    ['inventory','Inventario'], ['potion','Usar poción'],
    ['respawn','Reaparecer'],
  ];
  const addGroup = (player, title, items) => {
    const group = document.createElement('div');
    group.className = 'pause-player-keys';
    const heading = document.createElement('h3');
    heading.textContent = title;
    group.appendChild(heading);
    const rows = document.createElement('div');
    rows.className = 'pause-key-rows';
    items.forEach(([action, text]) => {
      if(player === 'p2' && (action === 'inventory' || action === 'potion')) return;
      const row = document.createElement('div');
      row.className = 'pause-key-row';
      const key = document.createElement('kbd');
      key.textContent = Controls.primaryLabel(player, action) || '—';
      const label = document.createElement('span');
      label.textContent = text;
      row.append(key, label);
      rows.appendChild(row);
    });
    group.appendChild(rows);
    host.appendChild(group);
  };
  addGroup('p1', 'MOVIMIENTO · JUGADOR 1', moveActions);
  addGroup('p1', 'EMOCIONES Y ATAJOS', emoActions);
  if(Game.coopMode && !Game.onlineCoop){
    addGroup('p2', 'JUGADOR 2 (CO-OP LOCAL)', [...moveActions, ...emoActions]);
  }
}

// Reanuda la partida desde la pausa.
function resumeGame(){
  Game.state = 'playing';
  hideAllOverlays();
  if(typeof updateComboHUD === 'function') updateComboHUD();
  Audio.playUi('confirm');
}
// Reinicia el nivel actual (desde pausa o game over).
function restartLevel(){
  hideAllOverlays();
  Game.state = 'playing';
  Player.levelDeaths = 0;
  Player2.levelDeaths = 0;
  loadLevel(Game.levelKey);
}
// Abandona la partida y vuelve al menú principal (con su música).
function quitToMenu(){
  hideAllOverlays();
  showMainMenu();
}
