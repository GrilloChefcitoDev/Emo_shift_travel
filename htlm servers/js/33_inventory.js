/* ============================================================
   EMO-SHIFT TRAVEL v13.26 — MÓDULO 33: INVENTARIO Y CUADERNO
   ------------------------------------------------------------
   Overlay translúcido sobre el mundo con 3 pestañas:
     • items  : 3 consumibles reales con icono pixel-art y uso directo
     • powers : emociones desbloqueadas + mejoras permanentes
     • relics : reliquias clave de la ruta y recuerdos desbloqueados

   Teclas: TAB o I abre/cierra · flechas navegan · ENTER/SPACE
   usa el objeto seleccionado · 1/2/3 cambian de pestaña · ESC cierra.
   ============================================================ */
"use strict";

const INVENTORY_META = {
  potion: {
    name: 'Poción curativa',
    desc: 'Recupera toda la vida al instante. Pulsa P o haz clic para usarla.',
    icon: '⚗',
    color: '#638f83',
    hotkey: 'P',
  },
  shield: {
    name: 'Escudo',
    desc: 'Absorbe el próximo golpe enemigo o de trampa automáticamente.',
    icon: '◊',
    color: '#857a99',
    hotkey: 'AUTO',
  },
  extra_life: {
    name: 'Vida extra',
    desc: 'Si caes derrotado, reapareces al instante con la vida completa.',
    icon: '♡',
    color: '#bd775d',
    hotkey: 'AUTO',
  },
};

const INVENTORY_POWERS = [
  { id:'ira',     name:'IRA',      sub:'BRASA · DASH Y GOLPE',      key:'1', color:'#b45f4e', desc:'Dash ígneo que rompe cristales frágiles y derrota ecos en línea recta.' },
  { id:'calma',   name:'CALMA',    sub:'MAREA · AGUA Y CAÍDA LENTA', key:'2', color:'#638f83', desc:'Flujo sereno que solidifica el agua, amortigua la caída y levanta vapor en válvulas calientes.' },
  { id:'miedo',   name:'MIEDO',    sub:'VOLTAJE · VISIÓN OCULTA',   key:'3', color:'#857a99', desc:'Pulso que revela plataformas fantasma y desactiva trampas cercanas.' },
  { id:'alegria', name:'ALEGRÍA',  sub:'BRISA · DOBLE SALTO',       key:'4', color:'#b89e61', desc:'Impulso ascendente adicional en el aire para alcanzar rutas altas.' },
];

let _invOpen = false;
let _invSel = 0;
let _invTab = 'items';
const INV_SLOTS = 3;

function isInventoryOpen(){ return _invOpen; }

function setInventoryTab(tab){
  if(!['items','powers','relics'].includes(tab)) return;
  _invTab = tab;
  _invSel = 0;
  renderInventory();
  if(typeof Audio !== 'undefined') Audio.playUi('tab');
}

function getInventoryItems(){
  const out = [];
  const order = ['potion','shield','extra_life'];
  for(let i=0; i<INV_SLOTS; i++){
    if(i < order.length){
      const key = order[i];
      out.push({type:'consumable', key, count: (Game.inventory && Game.inventory[key]) || 0, ...INVENTORY_META[key]});
    } else {
      out.push({type:'empty'});
    }
  }
  return out;
}

function openInventory(){
  if(_invOpen) return;
  if(!Game.currentLevel) return;
  if(Game.state !== 'playing') return;
  _invOpen = true;
  _invSel = 0;
  Game._prevState = Game.state;
  Game.state = 'inventory';
  const ov = document.getElementById('inventoryScreen');
  if(ov) ov.classList.add('show');
  renderInventory();
  if(typeof Audio !== 'undefined') Audio.playUi('confirm');
}

function closeInventory(){
  if(!_invOpen) return;
  _invOpen = false;
  const ov = document.getElementById('inventoryScreen');
  if(ov) ov.classList.remove('show');
  Game.state = Game._prevState || 'playing';
  if(typeof Audio !== 'undefined') Audio.playUi('back');
}

function renderInventory(){
  const grid = document.getElementById('invGrid');
  if(!grid) return;
  grid.innerHTML = '';
  grid.dataset.tab = _invTab;

  document.querySelectorAll('[data-inv-tab]').forEach(btn => {
    const active = btn.dataset.invTab === _invTab;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  const slLife = document.getElementById('invLife');
  const slPts  = document.getElementById('invPts');
  const slFrag = document.getElementById('invFrag');
  if(slLife && typeof Player !== 'undefined') slLife.textContent = `${Player.hp}/${Player.maxHp}`;
  if(slPts)  slPts.textContent  = `${Game.memoryPoints || 0} ★`;
  if(slFrag) slFrag.textContent = `${Game.fragmentsCollected || 0}/${Game.fragmentsTotal || 0}`;

  const subTitle = document.querySelector('#inventoryScreen .inv-panel h2');
  if(subTitle){
    subTitle.textContent = {
      items: 'CONSUMIBLES DE VIAJE',
      powers: 'EMOCIONES Y MEJORAS',
      relics: 'RELIQUIAS Y RECUERDOS'
    }[_invTab] || 'TUS OBJETOS';
  }

  const tipEl = document.getElementById('invTip');
  const defTip = {
    items: 'Elige un objeto para leer su uso o activar una poción. La partida permanece en pausa.',
    powers: 'Emociones desbloqueadas y mejoras permanentes adquiridas en el andén.',
    relics: 'Reliquias de las rutas finales y recuerdos reconstruidos al viajar.'
  }[_invTab];
  if(tipEl) tipEl.textContent = defTip;

  if(_invTab === 'items'){
    const items = getInventoryItems();
    items.forEach((item, i) => {
      const slot = document.createElement('div');
      slot.className = 'inv-slot';
      slot.setAttribute('role', 'option');
      slot.setAttribute('aria-selected', i === _invSel ? 'true' : 'false');
      if(i === _invSel) slot.classList.add('selected');

      const iconWrap = document.createElement('div');
      iconWrap.className = 'inv-canvas-wrap';
      if(typeof drawShopPixelIcon === 'function'){
        const cv = document.createElement('canvas');
        cv.width = 32; cv.height = 32;
        cv.className = 'inv-icon-canvas' + (item.count > 0 ? '' : ' empty-icon');
        drawShopPixelIcon(cv, { id: 'c_' + item.key, kind: 'consumable' });
        iconWrap.appendChild(cv);
      } else {
        const glyph = document.createElement('span');
        glyph.className = 'inv-icon-glyph';
        glyph.textContent = item.icon;
        iconWrap.appendChild(glyph);
      }

      const name = document.createElement('div');
      name.className = 'inv-name';
      name.textContent = item.name;

      const role = document.createElement('div');
      role.className = 'inv-role';
      role.textContent = item.key === 'potion' ? 'USO DIRECTO' : 'AUTOMÁTICO';

      const count = document.createElement('div');
      count.className = 'inv-count';
      count.textContent = `×${item.count}`;

      slot.append(iconWrap, name, role, count);

      if(item.count > 0){
        slot.classList.add('usable');
        slot.style.borderColor = item.color;
        const hotkey = document.createElement('div');
        hotkey.className = 'inv-hotkey';
        hotkey.textContent = item.key === 'potion' ? '[P] USAR' : 'PASIVO';
        slot.appendChild(hotkey);

        slot.addEventListener('mouseenter', () => { if(tipEl) tipEl.textContent = item.desc; });
        slot.addEventListener('mouseleave', () => { if(tipEl) tipEl.textContent = defTip; });
        slot.addEventListener('click', () => {
          _invSel = i;
          if(item.key === 'potion' && typeof useConsumable === 'function'){
            useConsumable('potion');
          } else if(tipEl){
            tipEl.textContent = item.desc;
          }
          renderInventory();
        });
      } else {
        slot.classList.add('empty');
        slot.addEventListener('mouseenter', () => {
          if(tipEl) tipEl.textContent = `${item.desc} (disponible en puestos de estación «M»)`;
        });
        slot.addEventListener('mouseleave', () => { if(tipEl) tipEl.textContent = defTip; });
      }
      grid.appendChild(slot);
    });
    return;
  }

  if(_invTab === 'powers'){
    const list = document.createElement('div');
    list.className = 'inv-powers-view';

    const emRow = document.createElement('div');
    emRow.className = 'inv-emotions-grid';
    INVENTORY_POWERS.forEach(p => {
      const unlocked = typeof isEmotionUnlocked === 'function' ? isEmotionUnlocked(p.id) : true;
      const active = typeof Player !== 'undefined' && Player.emotion === p.id;
      const card = document.createElement('div');
      card.className = 'inv-power-card' + (unlocked ? '' : ' locked') + (active ? ' active' : '');
      card.style.borderColor = unlocked ? p.color : '#46524f';
      card.innerHTML =
        `<div class="inv-power-head"><span class="inv-power-key">[${p.key}]</span><strong>${p.name}</strong><span>${unlocked ? (active ? 'ACTIVA' : 'LISTA') : 'BLOQUEADA'}</span></div>` +
        `<div class="inv-power-sub">${p.sub}</div>`;
      card.addEventListener('mouseenter', () => {
        if(tipEl) tipEl.textContent = unlocked ? p.desc : `${p.name}: avanza al capítulo correspondiente para despertarla.`;
      });
      card.addEventListener('mouseleave', () => { if(tipEl) tipEl.textContent = defTip; });
      emRow.appendChild(card);
    });

    const upgWrap = document.createElement('div');
    upgWrap.className = 'inv-upgrades-strip';
    if(typeof UPGRADES !== 'undefined'){
      Object.entries(UPGRADES).forEach(([key, meta]) => {
        const lvl = (Game.upgrades && Game.upgrades[key]) || 0;
        const max = meta.maxLevel || 3;
        const row = document.createElement('div');
        row.className = 'inv-upg-row';
        let pips = '';
        for(let n = 0; n < max; n++){
          pips += `<span class="inv-pip${n < lvl ? ' filled' : ''}"></span>`;
        }
        row.innerHTML = `<span class="inv-upg-name">${meta.name}</span><span class="inv-upg-pips">${pips}</span><span class="inv-upg-lvl">${lvl}/${max}</span>`;
        row.addEventListener('mouseenter', () => { if(tipEl) tipEl.textContent = meta.desc; });
        row.addEventListener('mouseleave', () => { if(tipEl) tipEl.textContent = defTip; });
        upgWrap.appendChild(row);
      });
    }

    list.append(emRow, upgWrap);
    grid.appendChild(list);
    return;
  }

  // Tab: relics
  const relicsWrap = document.createElement('div');
  relicsWrap.className = 'inv-relics-view';

  const keyLevels = ['L22','L23','L24'];
  const relRow = document.createElement('div');
  relRow.className = 'inv-relics-grid';
  keyLevels.forEach(lvlKey => {
    const lvl = (typeof LEVELS !== 'undefined' && LEVELS[lvlKey]) ? LEVELS[lvlKey] : {};
    const found = (Game.keepsakesFound || []).some(k => k.startsWith(lvlKey + ':'));
    const card = document.createElement('div');
    card.className = 'inv-relic-card' + (found ? ' found' : '');
    const relicMark = (typeof PixelArtPack !== 'undefined')
      ? `<img class="map-note-sprite" src="${PixelArtPack.iconDataURL('relic', found ? '#f0d79a' : '#556373')}" alt="">`
      : (found ? '★' : '·');
    card.innerHTML =
      `<div class="inv-relic-mark">${relicMark}</div>` +
      `<div class="inv-relic-title">${found ? (lvl.keepsakeName || ('Reliquia ' + lvlKey)) : 'Reliquia sin hallar'}</div>` +
      `<div class="inv-relic-loc">${lvlKey} · ${lvl.name || ''}</div>`;
    card.addEventListener('mouseenter', () => {
      if(tipEl) tipEl.textContent = found
        ? (lvl.keepsakeText || 'Reliquia clave recuperada para el desenlace.')
        : `Explora ${lvlKey} (${lvl.name || 'estación final'}) para encontrar esta reliquia.`;
    });
    card.addEventListener('mouseleave', () => { if(tipEl) tipEl.textContent = defTip; });
    relRow.appendChild(card);
  });

  const unlockedMemKeys = Object.keys(Game.unlockedMemories || {}).filter(k => Game.unlockedMemories[k]);
  const totalMemories = typeof MEMORIES_BY_LEVEL !== 'undefined' ? Object.keys(MEMORIES_BY_LEVEL).length : 30;
  const memSummary = document.createElement('div');
  memSummary.className = 'inv-memories-summary';
  const memNames = unlockedMemKeys.slice(-6).map(k => (typeof MEMORIES_BY_LEVEL !== 'undefined' && MEMORIES_BY_LEVEL[k]) ? `${k} ${MEMORIES_BY_LEVEL[k].title}` : k);
  memSummary.innerHTML =
    `<div class="inv-mem-count">RECUERDOS RECONSTRUIDOS · <strong>${unlockedMemKeys.length}/${totalMemories}</strong></div>` +
    `<div class="inv-mem-list">${memNames.length ? memNames.join(' · ') : 'Completa estaciones para recuperar recuerdos en tu cuaderno.'}</div>`;

  relicsWrap.append(relRow, memSummary);
  grid.appendChild(relicsWrap);
}

// Movimiento de selección con flechas (para consumibles).
function moveInvSel(dx, dy){
  if(_invTab !== 'items'){
    if(dx !== 0){
      const tabs = ['items','powers','relics'];
      const next = (tabs.indexOf(_invTab) + (dx > 0 ? 1 : -1) + tabs.length) % tabs.length;
      setInventoryTab(tabs[next]);
    }
    return;
  }
  _invSel = (_invSel + dx + dy + INV_SLOTS) % INV_SLOTS;
  renderInventory();
  if(typeof Audio !== 'undefined') Audio.playUi('hover');
}

// Confirmar selección con ENTER/SPACE.
function confirmInvSel(){
  if(_invTab !== 'items') return;
  const items = getInventoryItems();
  const it = items[_invSel];
  if(!it || it.type !== 'consumable' || it.count <= 0) return;
  if(it.key === 'potion' && typeof useConsumable === 'function'){
    useConsumable('potion');
    renderInventory();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-inv-tab]').forEach(btn => {
    btn.addEventListener('click', () => setInventoryTab(btn.dataset.invTab));
  });
});
