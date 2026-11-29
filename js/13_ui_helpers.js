/* ============================================================
   EMO-SHIFT TRAVEL v5.0 — MÓDULO 13: UI HELPERS
   Módulo separado desde index3.html (código original intacto)
   ============================================================ */
"use strict";
// ============================================================
// MÓDULO 13: UI HELPERS
// ============================================================
// v12 — Cola de avisos (toast queue): antes, una notificación nueva
// reemplazaba silenciosamente a la anterior. Ahora se encolan hasta 3
// avisos; el actual se muestra, y los siguientes se reproducen en
// orden cuando expira el anterior. Las repeticiones idénticas dentro
// de una ventana de 60 frames se agrupan (no se duplican).
let toastTimer = 0;
let toastQueue = [];        // array de {title, body, gold, ts}
let lastToastSignature = '';  // para deduplicar
let lastToastFrame = -999;

// Muestra el aviso emergente (toast) con título y texto; auto se oculta. type=true lo resalta como positivo.
function showToast(title, body, gold=false){
  const sig = title + '|' + body;
  // v12 — deduplicación: si la misma firma se mostró hace < 60 frames, no repetir
  if(sig === lastToastSignature && (Game.time - lastToastFrame) < 60){
    return;
  }
  // v12 — si la cola ya tiene 3 elementos, no apilar más (evita floods)
  if(toastQueue.length >= 3){
    return;
  }
  toastQueue.push({title, body, gold, ts: Game.time});
  lastToastSignature = sig;
  lastToastFrame = Game.time;
  // Si no hay un toast activo, mostrar este de inmediato
  if(toastTimer <= 0){
    _showNextToast();
  }
}

// v12 — Sacar el siguiente toast de la cola y mostrarlo
function _showNextToast(){
  if(toastQueue.length === 0){
    toastTimer = 0;
    const t = document.getElementById('toast');
    if(t) t.classList.remove('show');
    return;
  }
  const next = toastQueue.shift();
  const t = document.getElementById('toast');
  if(!t) return;
  document.getElementById('toastTitle').textContent = next.title;
  document.getElementById('toastBody').textContent = next.body;
  t.classList.toggle('gold', next.gold);
  t.classList.add('show');
  toastTimer = 160;
}

// Contador del toast: baja su timer y muestra el siguiente al expirar.
function updateToast(){
  if(toastTimer>0){
    toastTimer--;
    if(toastTimer<=0){
      // v12 — mostrar siguiente de la cola (si hay)
      _showNextToast();
    }
  }
}

// v12 — Limpia la cola de toasts (al cambiar de nivel o salir de escena)
function clearToasts(){
  toastQueue = [];
  toastTimer = 0;
  lastToastSignature = '';
  const t = document.getElementById('toast');
  if(t) t.classList.remove('show');
}
let subTimer = 0;
// Subtítulo inferior (frases de contexto) durante un tiempo determinado.
function showSubtitle(speaker, text, duration=180){
  document.getElementById('subSpeaker').textContent = speaker;
  document.getElementById('subText').textContent = text;
  document.getElementById('subBar').classList.add('show');
  subTimer = duration;
}
// Contador del subtítulo; lo oculta al expirar.
function updateSubtitle(){
  if(subTimer>0){
    subTimer--;
    if(subTimer<=0) document.getElementById('subBar').classList.remove('show');
  }
}

// Desbloquea al azar la siguiente prenda bloqueada (cada 10 fragmentos).
// v9: recorre las 3 categorías del guardarropa (outfit/scarf/hat).
function unlockRandomAccessory(){
  const types = ['scarf', 'hat', 'outfit'];
  for(const type of types){
    const items = ACCESSORIES[type];
    for(const item of items){
      if(!Game.unlockedAccessories[type].includes(item.id)){
        Game.unlockedAccessories[type].push(item.id);
        showToast('PRENDA DESBLOQUEADA', item.name || item.id, true);
        saveGame();
        return;
      }
    }
  }
}

function formatLevelTime(seconds){
  const s = Math.max(0, Number(seconds) || 0);
  const mins = Math.floor(s / 60);
  const secs = Math.floor(s % 60);
  const tenths = Math.floor((s * 10) % 10);
  return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0') + '.' + tenths;
}

function updateLevelTimerHUD(){
  const box = document.getElementById('levelTimer');
  if(!box) return;
  const active = Boolean(Game.currentLevel && Game.levelKey && Game.state === 'playing');
  const nextDisplay = active ? 'flex' : 'none';
  if(box.style.display !== nextDisplay) box.style.display = nextDisplay;
  if(!active) return;
  const curEl = document.getElementById('levelTimerCur');
  const bestEl = document.getElementById('levelTimerBest');
  const curText = formatLevelTime(Game.levelTime);
  if(curEl && curEl.textContent !== curText) curEl.textContent = curText;
  if(bestEl){
    const best = Game.bestTimes && Game.bestTimes[Game.levelKey];
    const bestText = (typeof best === 'number' && best > 0) ? ('MEJOR ' + formatLevelTime(best)) : '';
    if(bestEl.textContent !== bestText) bestEl.textContent = bestText;
    const bestDisplay = bestText ? 'inline' : 'none';
    if(bestEl.style.display !== bestDisplay) bestEl.style.display = bestDisplay;
  }
}

