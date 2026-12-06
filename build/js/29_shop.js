/* ============================================================
   EMO-SHIFT TRAVEL v9.6 — MÓDULO 29: TIENDAS
   ------------------------------------------------------------
   Sistema centralizado de máquinas expendedoras (tile 'M').

   Flujo:
   1. El jugador pulsa E cerca de un tile 'M' (ver 07_player.js).
   2. openShop() pausa el juego y muestra el overlay #shopScreen.
   3. renderShop() dibuja las tarjetas de SHOP_ITEMS (catálogo en
      06_game_state.js). Filtra por estado: comprable / no asequible
      / ya comprado.
   4. buyItem(itemId) valida, descuenta memoryPoints, aplica el
      efecto y guarda.
   5. closeShop() vuelve a 'playing'.

   Reglas (auditoría §1):
   • Una compra descuenta UNA vez (no se duplica por pulsar E varias
     veces): interactCooldown en 07_player.js ya evita eso. Además,
     cuando la tienda está abierta, Game.state='shop' y los inputs
     de movimiento/juego se ignoran.
   • Cosméticos (oneTime=true) no se pueden volver a comprar.
   • Mejoras respeta UPGRADES.maxLevel.
   • Co-op: solo P1 abre la tienda, pero AMBOS jugadores ven el
     efecto de la compra (compartido). El descuento se hace una vez.
   • Esc/E salen de la tienda.
   • El inventario de consumibles se guarda en Game.inventory y
     persiste en localStorage.
   ============================================================ */
"use strict";

// Estado interno: si la tienda está abierta.
let _shopOpen = false;
let _shopCategory = 'upgrade';

// Devuelve true si la tienda está abierta (lo usa 07_player para
// ignorar inputs de movimiento durante la compra).
function isShopOpen(){ return _shopOpen; }

// Abre la tienda: pausa el mundo, muestra el overlay, render inicial.
function openShop(){
  if(_shopOpen) return;
  if(!Game.currentLevel) return;
  _shopOpen = true;
  // v9.6: pausa el juego SIN pasar a estado 'paused' (que abriría
  // el menú de pausa). Usamos un estado propio 'shop'.
  Game._prevState = Game.state;
  Game.state = 'shop';
  document.getElementById('shopScreen').classList.add('show');
  // Nombre de la ubicación: nivel actual
  document.getElementById('shopLocationName').textContent =
    (Game.currentLevel.name || 'MÁQUINA EXPENDEDORA') + ' · TIENDA';
  renderShop();
  Audio.sfx('menu');
}

// Cierra la tienda y vuelve a 'playing' (o al estado previo).
function closeShop(){
  if(!_shopOpen) return;
  _shopOpen = false;
  document.getElementById('shopScreen').classList.remove('show');
  // Restaurar el estado previo (típicamente 'playing')
  Game.state = Game._prevState || 'playing';
  Audio.sfx('menu');
}

// Renderiza las tarjetas de la tienda. Se llama al abrir y tras
// cada compra (para refrescar precios/estados).
function renderShop(){
  const grid = document.getElementById('shopGrid');
  if(!grid) return;
  grid.innerHTML = '';
  const points=document.getElementById('shopMemoryPts');
  if(points) points.textContent = Game.memoryPoints;
  document.querySelectorAll('[data-shop-category]').forEach(button=>{
    const active=button.dataset.shopCategory===_shopCategory;
    button.classList.toggle('active',active);
    button.setAttribute('aria-pressed',String(active));
  });
  const visibleItems=SHOP_ITEMS.filter(item=>(item.category||item.kind)===_shopCategory);
  const status=document.getElementById('shopCategoryNote');
  if(status) status.textContent={upgrade:'Pequeños ajustes para el viaje',consumable:'Preparativos para el próximo tramo',cosmetic:'Detalles encontrados en los recuerdos'}[_shopCategory]||'';

  for(const item of visibleItems){
    const card = document.createElement('article');
    card.className = 'shop-card';

    // ¿Ya comprado (oneTime)?
    const purchased = item.oneTime && Game.purchasedItems[item.id];
    // ¿Asequible?
    const affordable = !purchased && Game.memoryPoints >= item.price;
    // Para upgrades: ¿al máximo?
    let atMax = false;
    let currentLevel = 0;
    if(item.kind === 'upgrade'){
      currentLevel = Game.upgrades[item.upgradeKey] || 0;
      const maxLvl = UPGRADES[item.upgradeKey] ? UPGRADES[item.upgradeKey].maxLevel : 3;
      atMax = currentLevel >= maxLvl;
    }
    // Para consumibles: ¿cuántos en inventario?
    let ownedCount = 0;
    if(item.kind === 'consumable'){
      ownedCount = Game.inventory[item.consumableKey] || 0;
    }
    // Para cosméticos: ¿ya desbloqueado (aunque no comprado en tienda)?
    let alreadyUnlocked = false;
    if(item.kind === 'cosmetic'){
      alreadyUnlocked = (Game.unlockedAccessories[item.cosmeticCat] || []).includes(item.cosmeticId);
    }

    if(purchased || atMax || alreadyUnlocked) card.classList.add('purchased');
    else if(!affordable) card.classList.add('unaffordable');

    // Sufijo info: nivel actual o cantidad
    let extra = '';
    if(item.kind === 'upgrade'){
      const maxLvl = UPGRADES[item.upgradeKey] ? UPGRADES[item.upgradeKey].maxLevel : 3;
      extra = `<span class="shop-level">nv ${currentLevel}/${maxLvl}</span>`;
    } else if(item.kind === 'consumable'){
      extra = `<span class="shop-owned">tienes ${ownedCount}</span>`;
    }

    const icon=document.createElement('canvas');icon.className='shop-pixel-icon';icon.width=32;icon.height=32;icon.setAttribute('aria-hidden','true');drawShopPixelIcon(icon,item);
    const copy=document.createElement('div');copy.className='shop-copy';
    const heading=document.createElement('div');heading.className='shop-card-heading';
    const name=document.createElement('span');name.className='shop-name';name.textContent=item.name;
    const badge=document.createElement('span');badge.className='shop-level';badge.textContent=extra.replace(/<[^>]*>/g,'').trim();heading.append(name,badge);
    const desc=document.createElement('div');desc.className='shop-desc';desc.textContent=item.desc;
    const footer=document.createElement('div');footer.className='shop-card-footer';
    const price=document.createElement('span');price.className='shop-price';price.textContent=`${item.price} PTS`;
    if(item.kind==='consumable'&&ownedCount>0) price.textContent+=` · ${ownedCount}`;
    const buy=document.createElement('button');buy.className='shop-buy';buy.type='button';
    if(purchased||atMax||alreadyUnlocked){buy.textContent=atMax?'AL MÁXIMO':'ADQUIRIDO';buy.disabled=true;}
    else if(!affordable){buy.textContent=`FALTAN ${item.price-Game.memoryPoints}`;buy.disabled=true;}
    else {buy.textContent='CANJEAR';buy.addEventListener('click',()=>{if(buyItem(item.id))renderShop();});}
    footer.append(price,buy);copy.append(heading,desc,footer);card.append(icon,copy);
    grid.appendChild(card);
  }
}

function setShopCategory(category){
  if(!['upgrade','consumable','cosmetic'].includes(category)) return;
  _shopCategory=category;renderShop();Audio.sfx('menu');
}

// Iconos de 8 bits dibujados en una cuadrícula de 4px, con pigmentos mate.
function drawShopPixelIcon(canvas,item){
  const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
  const palettes={upgrade:['#d2a764','#8c6546'],consumable:['#8eaa85','#526b60'],cosmetic:['#bd8b83','#765d72']};
  const [light,dark]=palettes[item.kind]||palettes.upgrade;
  ctx.fillStyle='#253039';ctx.fillRect(2,2,28,28);ctx.fillStyle='#b89c6c';ctx.fillRect(2,2,28,2);
  const id=item.id;
  if(id.includes('potion')){ctx.fillStyle=light;ctx.fillRect(12,6,8,4);ctx.fillRect(9,10,14,14);ctx.fillRect(12,24,8,3);ctx.fillStyle=dark;ctx.fillRect(12,14,8,6);ctx.fillStyle='#d9c8a0';ctx.fillRect(13,11,3,3);}
  else if(id.includes('shield')){ctx.fillStyle=light;ctx.fillRect(8,7,16,3);ctx.fillRect(6,10,20,12);ctx.fillRect(9,22,14,4);ctx.fillRect(13,26,6,3);ctx.fillStyle=dark;ctx.fillRect(13,10,6,13);}
  else if(id.includes('life')||id.includes('Hp')){ctx.fillStyle=light;ctx.fillRect(6,10,8,8);ctx.fillRect(18,10,8,8);ctx.fillRect(10,18,12,5);ctx.fillRect(13,23,6,4);ctx.fillStyle=dark;ctx.fillRect(14,12,4,8);}
  else if(id.includes('scarf')){ctx.fillStyle=light;ctx.fillRect(7,10,18,6);ctx.fillRect(13,16,7,10);ctx.fillRect(9,23,6,4);ctx.fillStyle=dark;ctx.fillRect(10,12,12,2);}
  else if(id.includes('hat')){ctx.fillStyle=light;ctx.fillRect(11,7,10,5);ctx.fillRect(8,12,16,7);ctx.fillRect(6,19,20,4);ctx.fillStyle=dark;ctx.fillRect(14,4,4,4);}
  else if(id.includes('outfit')){ctx.fillStyle=light;ctx.fillRect(11,7,10,5);ctx.fillRect(8,12,16,12);ctx.fillRect(6,15,4,9);ctx.fillRect(22,15,4,9);ctx.fillStyle=dark;ctx.fillRect(13,13,6,8);}
  else {ctx.fillStyle=light;ctx.fillRect(13,6,6,5);ctx.fillRect(9,11,14,5);ctx.fillRect(7,16,18,6);ctx.fillRect(11,22,10,5);ctx.fillStyle=dark;ctx.fillRect(14,11,4,12);}
}

// Procesa la compra de un item. Devuelve true si tuvo éxito.
function buyItem(itemId){
  const item = SHOP_ITEMS.find(it => it.id === itemId);
  if(!item){
    showToast('ERROR', 'Ese objeto no existe en la tienda.');
    return false;
  }
  // ¿Ya comprado (oneTime)?
  if(item.oneTime && Game.purchasedItems[item.id]){
    showToast('YA COMPRADO', 'Este objeto ya lo tienes.');
    return false;
  }
  // ¿Suficientes puntos?
  if(Game.memoryPoints < item.price){
    showToast('PUNTOS INSUFICIENTES',
      `Necesitas ${item.price}, tienes ${Game.memoryPoints}.`);
    Audio.sfx('hurt');
    return false;
  }
  // Para upgrades: ¿al máximo?
  if(item.kind === 'upgrade'){
    const up = UPGRADES[item.upgradeKey];
    const cur = Game.upgrades[item.upgradeKey] || 0;
    if(cur >= up.maxLevel){
      showToast('AL MÁXIMO', `${item.name} ya está al nivel máximo.`);
      return false;
    }
  }
  // Para cosméticos: ¿ya desbloqueado?
  if(item.kind === 'cosmetic'){
    if((Game.unlockedAccessories[item.cosmeticCat] || []).includes(item.cosmeticId)){
      showToast('YA DESBLOQUEADO', 'Ese accesorio ya lo tienes.');
      return false;
    }
  }

  // === APLICAR COMPRA ===
  // 1. Descontar puntos
  Game.memoryPoints -= item.price;

  // 2. Aplicar efecto según tipo
  if(item.kind === 'upgrade'){
    Game.upgrades[item.upgradeKey] = (Game.upgrades[item.upgradeKey] || 0) + 1;
    // Si es maxHp, recalcular vida máxima y curar
    if(item.upgradeKey === 'maxHp'){
      const hpBonus = Game.upgrades.maxHp || 0;
      Player.maxHp = DIFFICULTY[Game.difficulty].hp + hpBonus;
      Player.hp = Player.maxHp;
      if(Game.coopMode){
        Player2.maxHp = DIFFICULTY[Game.difficulty].hp + hpBonus;
        Player2.hp = Player2.maxHp;
      }
      updateHpBar();
    }
  } else if(item.kind === 'consumable'){
    Game.inventory[item.consumableKey] = (Game.inventory[item.consumableKey] || 0) + 1;
  } else if(item.kind === 'cosmetic'){
    // Desbloquear accesorio en unlockedAccessories
    if(!Game.unlockedAccessories[item.cosmeticCat].includes(item.cosmeticId)){
      Game.unlockedAccessories[item.cosmeticCat].push(item.cosmeticId);
    }
  }

  // 3. Marcar como comprado (para oneTime)
  if(item.oneTime){
    Game.purchasedItems[item.id] = true;
  }

  // 4. Guardar
  saveGame();

  // 5. Feedback
  Audio.sfx('upgrade');
  showToast('COMPRA EXITOSA', `${item.name} adquirido por ${item.price} pts.`);

  return true;
}

// v9.6 — USO de consumibles: el jugador pulsa una tecla (P=poción) para
// usar el consumible si lo tiene.
// v11 — Compatibilidad con el inventario (uso por clic) y validación de
// vida: no gasta la poción si ya estás al máximo (feedback por toast).
function useConsumable(consumableKey){
  // v11: usar desde 'playing' (tecla P) o 'inventory' (clic en el slot)
  if(Game.state !== 'playing' && Game.state !== 'inventory') return;
  if(!Game.inventory[consumableKey] || Game.inventory[consumableKey] <= 0) return;
  if(consumableKey === 'potion'){
    // v11: si la vida ya está al máximo, NO gastar la poción
    if(Player.hp >= Player.maxHp && (!Game.coopMode || Player2.hp >= Player2.maxHp)){
      showToast('VIDA LLENA', 'No necesitas la poción ahora.');
      Audio.sfx('hurt');
      return;
    }
    // Cura a P1 (y a P2 en co-op) al máximo
    Player.hp = Player.maxHp;
    if(Game.coopMode) Player2.hp = Player2.maxHp;
    updateHpBar();
    Game.inventory.potion--;
    saveGame();
    Audio.sfx('rebuild');
    showToast('POCIÓN USADA', 'Vida restaurada.');
    // Partículas verdes curativas
    for(let i=0;i<24;i++){
      spawnParticle(Player.x + Player.w/2, Player.y + Player.h/2, '#7fa650',
        {spread: 3, life: 28, size: 2, gravity: -0.05, upward: 1, skipReduceFx: true});
    }
  }
  // shield y extra_life se aplican automáticamente en damagePlayer/killPlayer
}

// Inicialización: listeners de los botones de la tienda.
function initShopUI(){
  const btnClose = document.getElementById('btnCloseShop');
  if(btnClose){
    btnClose.addEventListener('click', () => {
      Audio.sfx('menu');
      closeShop();
    });
  }
  document.querySelectorAll('[data-shop-category]').forEach(button=>button.addEventListener('click',()=>setShopCategory(button.dataset.shopCategory)));
}
