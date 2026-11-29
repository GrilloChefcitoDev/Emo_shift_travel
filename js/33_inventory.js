/* ============================================================
   EMO-SHIFT TRAVEL v11 — MÓDULO 33: INVENTARIO
   ------------------------------------------------------------
   Inventario de 3 consumibles reales; sin ranuras vacías de relleno.
   Se muestra sobre el mundo y congela la simulación mientras está abierto. Teclado y ratón.

   Teclas: TAB o I abre/cierra · flechas navegan · ENTER/SPACE
   usa el objeto seleccionado · ESC cierra. Clic en una ranura
   con cantidad la usa (poción) o explica su uso pasivo.

   Los consumibles se definen en SHOP_ITEMS (06_game_state.js)
   y se guardan en Game.inventory (persiste en localStorage).
   ============================================================ */
"use strict";

const INVENTORY_META = {
  potion: {
    name: 'Poción curativa',
    desc: 'Recupera toda la vida al instante. Pulsa P para usarla rápido.',
    icon: '⚗',
    color: '#7fa650',
    hotkey: 'P',
  },
  shield: {
    name: 'Escudo',
    desc: 'Absorbe el próximo golpe. Se activa solo cuando te golpean.',
    icon: '◊',
    color: '#3a7ca5',
    hotkey: '—',
  },
  extra_life: {
    name: 'Vida extra',
    desc: 'Si mueres, reapareces con toda la vida. Se aplica sola, 1 uso.',
    icon: '♡',
    color: '#b5573a',
    hotkey: '—',
  },
};

let _invOpen = false;
let _invSel = 0;
const INV_SLOTS = 3;   // tres objetos existentes

function isInventoryOpen(){ return _invOpen; }

// Lista compacta de los tres objetos que existen en el juego.
function getInventoryItems(){
  const out = [];
  const order = ['potion','shield','extra_life'];
  for(let i=0; i<INV_SLOTS; i++){
    if(i < order.length){
      const key = order[i];
      out.push({type:'consumable', key, count: Game.inventory[key] || 0, ...INVENTORY_META[key]});
    } else {
      out.push({type:'empty'});
    }
  }
  return out;
}

function openInventory(){
  if(_invOpen) return;
  if(!Game.currentLevel) return;
  if(Game.state !== 'playing') return;   // no abrir sobre otros overlays
  _invOpen = true;
  _invSel = 0;
  Game._prevState = Game.state;
  Game.state = 'inventory';
  const ov = document.getElementById('inventoryScreen');
  if(ov) ov.classList.add('show');
  renderInventory();
  Audio.sfx('menu');
}

function closeInventory(){
  if(!_invOpen) return;
  _invOpen = false;
  const ov = document.getElementById('inventoryScreen');
  if(ov) ov.classList.remove('show');
  Game.state = Game._prevState || 'playing';
  Audio.sfx('menu');
}

function renderInventory(){
  const grid = document.getElementById('invGrid');
  if(!grid) return;
  grid.innerHTML = '';
  const items = getInventoryItems();
  const slLife = document.getElementById('invLife');
  const slPts  = document.getElementById('invPts');
  const slFrag = document.getElementById('invFrag');
  if(slLife) slLife.textContent = `${Player.hp}/${Player.maxHp}`;
  if(slPts)  slPts.textContent  = `${Game.memoryPoints} pts`;
  if(slFrag) slFrag.textContent = `${Game.fragmentsCollected}/${Game.fragmentsTotal}`;
  const tipEl = document.getElementById('invTip');
  const defTip = 'Selecciona un objeto para leer su uso. La partida permanece en pausa.';

  items.forEach((item, i) => {
    const slot = document.createElement('div');
    slot.className = 'inv-slot';
    slot.setAttribute('role','option');
    slot.setAttribute('aria-selected',i===_invSel?'true':'false');
    if(i === _invSel) slot.classList.add('selected');
    if(item.type === 'empty'){
      slot.classList.add('empty');
      slot.innerHTML = '<span class="inv-empty">ESPACIO LIBRE</span>';
    } else if(item.count > 0){
      slot.classList.add('usable');
      slot.style.borderColor = item.color;
      slot.innerHTML =
        `<img class="inv-icon" src="assets/ui/items/${item.key}.svg" alt="" draggable="false">` +
        `<div class="inv-name">${item.name}</div>` +
        `<div class="inv-role">${item.key==='potion'?'USO DIRECTO':'EFECTO AUTOMÁTICO'}</div>` +
        `<div class="inv-count">×${item.count}</div>` +
        `<div class="inv-hotkey">${item.key==='potion'?'P · USAR':'SE ACTIVA SOLO'}</div>`;
      slot.addEventListener('mouseenter', () => { if(tipEl) tipEl.textContent = item.desc; });
      slot.addEventListener('mouseleave', () => { if(tipEl) tipEl.textContent = defTip; });
      slot.addEventListener('click', () => {
        _invSel = i;
        renderInventory();
        if(item.key === 'potion'){
          useConsumable('potion');
          renderInventory();
        } else if(tipEl){
          tipEl.textContent = item.key === 'shield'
            ? 'El escudo se activa solo cuando te golpean. No necesita clic.'
            : 'La vida extra se aplica sola al morir. No necesita clic.';
        }
      });
    } else {
      slot.classList.add('empty');
      slot.innerHTML =
        `<img class="inv-icon empty-icon" src="assets/ui/items/${item.key}.svg" alt="" draggable="false">` +
        `<div class="inv-name" style="opacity:.45">${item.name}</div>` +
        `<div class="inv-role" style="opacity:.45">${item.key==='potion'?'USO DIRECTO':'EFECTO AUTOMÁTICO'}</div>` +
        `<div class="inv-count">×0</div>`;
      slot.addEventListener('mouseenter', () => {
        if(tipEl) tipEl.textContent = `${item.desc} (cómpralo en una máquina expendedora «M»)`;
      });
      slot.addEventListener('mouseleave', () => { if(tipEl) tipEl.textContent = defTip; });
    }
    grid.appendChild(slot);
  });
}

// Movimiento de selección con flechas (grid 3×3).
function moveInvSel(dx, dy){
  let col = _invSel % 3;
  let row = Math.floor(_invSel / 3);
  col = (col + dx + 3) % 3;
  row = (row + dy + 3) % 3;
  _invSel = row * 3 + col;
  renderInventory();
  Audio.sfx('menu');
}

// Confirmar selección con ENTER/SPACE.
function confirmInvSel(){
  const items = getInventoryItems();
  const it = items[_invSel];
  if(!it || it.type !== 'consumable' || it.count <= 0) return;
  if(it.key === 'potion'){
    useConsumable('potion');
    renderInventory();
  }
}
