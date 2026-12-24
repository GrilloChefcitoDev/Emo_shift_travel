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
let _shopKioskRaf = null;
let _shopSparkTimer = 0;
let _shopJustBoughtId = null;

// Devuelve true si la tienda está abierta (lo usa 07_player para
// ignorar inputs de movimiento durante la compra).
function isShopOpen(){ return _shopOpen; }

function startShopKioskAnim(){
  stopShopKioskAnim();
  const loop = (now) => {
    if(!_shopOpen){ _shopKioskRaf = null; return; }
    const cv = document.getElementById('shopKioskCanvas');
    if(cv) drawShopKioskScene(cv, now * 0.001);
    if(_shopSparkTimer > 0) _shopSparkTimer--;
    _shopKioskRaf = requestAnimationFrame(loop);
  };
  _shopKioskRaf = requestAnimationFrame(loop);
}

function stopShopKioskAnim(){
  if(_shopKioskRaf){
    cancelAnimationFrame(_shopKioskRaf);
    _shopKioskRaf = null;
  }
}

function drawShopKioskScene(canvas, sec){
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const W = canvas.width, H = canvas.height;
  ctx.fillStyle = '#152024';
  ctx.fillRect(0, 0, W, H);
  // Estante trasero y vigas de estación
  ctx.fillStyle = '#25353a';
  ctx.fillRect(2, 2, W - 4, H - 4);
  ctx.fillStyle = '#384b49';
  ctx.fillRect(4, 29, W - 8, 3);
  ctx.fillRect(4, 42, W - 8, 4);
  // Toldo rayado cálido del puesto
  for(let x = 2; x < W - 2; x += 8){
    ctx.fillStyle = ((x / 8) % 2 === 0) ? '#bd775d' : '#d2bd84';
    ctx.fillRect(x, 2, 8, 6);
    ctx.fillStyle = ((x / 8) % 2 === 0) ? '#8a4f3b' : '#9c8652';
    ctx.fillRect(x, 8, 8, 2);
  }
  // Farol colgante con balanceo suave
  const sway = Math.round(Math.sin(sec * 2.2) * 1.5);
  ctx.fillStyle = '#68746b';
  ctx.fillRect(19 + sway, 10, 2, 6);
  ctx.fillStyle = '#d2bd84';
  ctx.fillRect(16 + sway, 16, 8, 9);
  ctx.fillStyle = '#f3e5be';
  ctx.fillRect(18 + sway, 18, 4, 5);
  const glowA = 0.14 + Math.sin(sec * 4.5) * 0.05;
  ctx.fillStyle = `rgba(210,189,132,${glowA.toFixed(3)})`;
  ctx.fillRect(11 + sway, 12, 18, 17);

  // Viales / casetes en el estante
  const bob1 = Math.round(Math.sin(sec * 2.8) * 1);
  ctx.fillStyle = '#638f83';
  ctx.fillRect(42, 20 + bob1, 7, 9);
  ctx.fillStyle = '#9db9a3';
  ctx.fillRect(44, 18 + bob1, 3, 2);

  // Cartel giratorio de cinta / memoria en el centro-derecha
  const spinW = Math.max(4, Math.round(Math.abs(Math.cos(sec * 1.8)) * 18));
  const sx = 76 - Math.floor(spinW / 2);
  ctx.fillStyle = '#35323d';
  ctx.fillRect(sx, 16, spinW, 11);
  ctx.fillStyle = '#d2bd84';
  if(spinW >= 8){
    ctx.fillRect(sx + 2, 19, 3, 3);
    ctx.fillRect(sx + spinW - 5, 19, 3, 3);
  } else {
    ctx.fillRect(sx + 1, 18, Math.max(2, spinW - 2), 7);
  }

  // Radio/reloj pequeño al extremo derecho
  ctx.fillStyle = '#857a99';
  ctx.fillRect(98, 19, 16, 10);
  ctx.fillStyle = '#d2bd84';
  const barH = 2 + Math.floor((Math.sin(sec * 6) * 0.5 + 0.5) * 4);
  ctx.fillRect(102, 27 - barH, 3, barH);
  ctx.fillRect(108, 25 - (barH % 3), 3, 2 + (barH % 3));

  // Destello dorado tras comprar
  if(_shopSparkTimer > 0){
    const a = Math.min(1, _shopSparkTimer / 22);
    ctx.fillStyle = `rgba(210,189,132,${(a * 0.5).toFixed(2)})`;
    ctx.fillRect(4, 10, W - 8, H - 14);
    for(let i = 0; i < 6; i++){
      const px = 20 + ((i * 21 + Math.floor(sec * 40)) % (W - 36));
      const py = 12 + ((i * 11) % 24);
      ctx.fillStyle = '#f6eccb';
      ctx.fillRect(px, py, 2, 2);
    }
  }
}

// Abre la tienda: pausa el mundo, muestra el overlay, render inicial.
function openShop(){
  if(_shopOpen) return;
  if(!Game.currentLevel) return;
  _shopOpen = true;
  _shopJustBoughtId = null;
  _shopSparkTimer = 0;
  Game._prevState = Game.state;
  Game.state = 'shop';
  document.getElementById('shopScreen').classList.add('show');
  document.getElementById('shopLocationName').textContent =
    (Game.currentLevel.name || 'MÁQUINA EXPENDEDORA') + ' · TIENDA';
  renderShop();
  startShopKioskAnim();
  Audio.playUi('confirm');
}

// Cierra la tienda y vuelve a 'playing' (o al estado previo).
function closeShop(){
  if(!_shopOpen) return;
  _shopOpen = false;
  stopShopKioskAnim();
  document.getElementById('shopScreen').classList.remove('show');
  Game.state = Game._prevState || 'playing';
  Audio.playUi('back');
}

function toggleShopCosmeticEquip(item){
  if(!item || item.kind !== 'cosmetic') return;
  const cat = item.cosmeticCat;
  const id = item.cosmeticId;
  if(!Game.accessory) Game.accessory = { outfit:'standard', scarf:'default', hat:'none' };
  const defaults = { outfit:'standard', scarf:'default', hat:'none' };
  const currentlyEquipped = Game.accessory[cat] === id;
  Game.accessory[cat] = currentlyEquipped ? defaults[cat] : id;
  if(typeof saveGame === 'function') saveGame();
  if(typeof Audio !== 'undefined') Audio.playUi('confirm');
  if(typeof showToast === 'function'){
    showToast(currentlyEquipped ? 'DESEQUIPADO' : 'EQUIPADO', item.name, !currentlyEquipped);
  }
  renderShop();
}

// Renderiza las tarjetas de la tienda. Se llama al abrir y tras
// cada compra (para refrescar precios/estados).
function renderShop(){
  const grid = document.getElementById('shopGrid');
  if(!grid) return;
  grid.innerHTML = '';
  const points = document.getElementById('shopMemoryPts');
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
    if(_shopJustBoughtId === item.id) card.classList.add('just-bought');

    const purchased = item.oneTime && Game.purchasedItems[item.id];
    let atMax = false;
    let currentLevel = 0;
    let maxLvl = 3;
    let effectivePrice = item.price;
    if(item.kind === 'upgrade'){
      currentLevel = Game.upgrades[item.upgradeKey] || 0;
      maxLvl = UPGRADES[item.upgradeKey] ? UPGRADES[item.upgradeKey].maxLevel : 3;
      atMax = currentLevel >= maxLvl;
      if(typeof getUpgradeCost === 'function'){
        const uCost = getUpgradeCost(item.upgradeKey, currentLevel);
        if(uCost != null) effectivePrice = uCost;
      }
    }
    const affordable = !purchased && !atMax && Game.memoryPoints >= effectivePrice;
    let ownedCount = 0;
    if(item.kind === 'consumable'){
      ownedCount = Game.inventory[item.consumableKey] || 0;
    }
    let alreadyUnlocked = false;
    if(item.kind === 'cosmetic'){
      alreadyUnlocked = (Game.unlockedAccessories[item.cosmeticCat] || []).includes(item.cosmeticId);
    }
    const ownedCosmetic = item.kind === 'cosmetic' && (purchased || alreadyUnlocked);
    const isEquipped = ownedCosmetic && Game.accessory && Game.accessory[item.cosmeticCat] === item.cosmeticId;

    if(purchased || atMax || alreadyUnlocked) card.classList.add('purchased');
    else if(!affordable) card.classList.add('unaffordable');
    if(isEquipped) card.classList.add('equipped');

    const icon=document.createElement('canvas');icon.className='shop-pixel-icon';icon.width=32;icon.height=32;icon.setAttribute('aria-hidden','true');drawShopPixelIcon(icon,item);
    const copy=document.createElement('div');copy.className='shop-copy';
    const heading=document.createElement('div');heading.className='shop-card-heading';
    const name=document.createElement('span');name.className='shop-name';name.textContent=item.name;
    const badge=document.createElement('span');badge.className='shop-level';
    if(item.kind === 'upgrade'){
      badge.textContent = `NV ${currentLevel}/${maxLvl}`;
    } else if(item.kind === 'consumable'){
      badge.textContent = `TIENES ${ownedCount}`;
    } else {
      badge.textContent = isEquipped ? 'EQUIPADO' : (ownedCosmetic ? 'TUYO' : 'PRENDA');
    }
    heading.append(name,badge);

    const desc=document.createElement('div');desc.className='shop-desc';desc.textContent=item.desc;
    if(item.kind === 'upgrade'){
      const pips = document.createElement('div');
      pips.className = 'shop-pips';
      for(let n = 0; n < maxLvl; n++){
        const pip = document.createElement('span');
        pip.className = 'shop-pip' + (n < currentLevel ? ' filled' : '');
        pips.appendChild(pip);
      }
      desc.appendChild(pips);
    }

    const footer=document.createElement('div');footer.className='shop-card-footer';
    const price=document.createElement('span');price.className='shop-price';
    price.textContent = ownedCosmetic ? (isEquipped ? 'EN USO' : 'LISTO') : (atMax ? 'MAX' : `${effectivePrice} ★`);
    if(item.kind==='consumable'&&ownedCount>0) price.textContent+=` · ×${ownedCount}`;

    const buy=document.createElement('button');buy.className='shop-buy';buy.type='button';
    if(ownedCosmetic){
      buy.textContent = isEquipped ? 'QUITAR' : 'EQUIPAR';
      buy.classList.add('shop-equip');
      buy.addEventListener('click', () => toggleShopCosmeticEquip(item));
    } else if(atMax){
      buy.textContent = 'AL MÁXIMO';
      buy.disabled = true;
    } else if(!affordable){
      buy.textContent = `FALTAN ${effectivePrice - Game.memoryPoints}`;
      buy.disabled = true;
    } else {
      buy.textContent = 'CANJEAR';
      buy.addEventListener('click', () => {
        if(buyItem(item.id)){
          _shopJustBoughtId = item.id;
          _shopSparkTimer = 26;
          renderShop();
        }
      });
    }
    footer.append(price,buy);copy.append(heading,desc,footer);card.append(icon,copy);
    grid.appendChild(card);
  }
  _shopJustBoughtId = null;
}

function setShopCategory(category){
  if(!['upgrade','consumable','cosmetic'].includes(category)) return;
  _shopCategory=category;renderShop();Audio.playUi('tab');
}

// Iconos pixel-art 32x32 unificados: usa los PNG reales de Nara v2 cuando coinciden
// con objetos/cosméticos de Nara (100% misma identidad visual en tienda, inventario y mundo).
function drawShopPixelIcon(canvas,item){
  const ctx=canvas.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  ctx.fillStyle='#101822';ctx.fillRect(0,0,32,32);
  ctx.fillStyle='#182430';ctx.fillRect(2,2,28,28);
  ctx.fillStyle='#c9a45c';ctx.fillRect(2,2,28,2);
  const id = String(item.id || '');
  // 1) Icono PNG real del pipeline Nara v2 para objetos y cosméticos coincidentes
  if(typeof NARA_V2_ASSETS !== 'undefined'){
    let iconId = null;
    if(id.includes('potion')) iconId = 'potion';
    else if(id.includes('shield')) iconId = 'shield';
    else if(id.includes('cap')) iconId = 'cap';
    else if(id.includes('beanie')) iconId = 'beanie';
    else if(id.includes('flower')) iconId = 'flower';
    else if(id.includes('crown')) iconId = 'crown';
    else if(id.includes('halo')) iconId = 'halo';
    else if(id.includes('backpack')) iconId = 'backpack';
    else if(item.kind === 'upgrade') iconId = 'cassette';
    const pngIcon = iconId ? NARA_V2_ASSETS.getIcon(iconId) : null;
    if(pngIcon){
      ctx.drawImage(pngIcon, 2, 3, 28, 28);
      return;
    }
  }
  if(typeof PixelArtPack === 'undefined') return;
  let kind = 'cassette', accent = '#dfbf7b';
  if(id.includes('potion')){ kind = 'potion'; accent = '#5fa89f'; }
  else if(id.includes('shield')){ kind = 'shield'; accent = '#8f7ec4'; }
  else if(id.includes('life') || id.includes('Hp')){ kind = 'extra_life'; accent = '#d9644a'; }
  else if(id.includes('scarf')){ kind = 'cosmetic_scarf'; accent = '#c97b59'; }
  else if(id.includes('hat')){ kind = 'cosmetic_hat'; accent = '#dfbf7b'; }
  else if(id.includes('outfit')){ kind = 'cosmetic_coat'; accent = '#5fa89f'; }
  else if(item.kind === 'upgrade'){ kind = 'cassette'; accent = '#dfbf7b'; }
  const src = PixelArtPack.getItemIconCanvas(kind, accent);
  ctx.drawImage(src, 2, 2, 28, 28);
}

// Procesa la compra de un item. Devuelve true si tuvo éxito.
function buyItem(itemId){
  const item = SHOP_ITEMS.find(it => it.id === itemId);
  if(!item){
    showToast('ERROR', 'Ese objeto no existe en la tienda.');
    Audio.playUi('error');
    return false;
  }
  // ¿Ya comprado (oneTime)?
  if(item.oneTime && Game.purchasedItems[item.id]){
    showToast('YA COMPRADO', 'Este objeto ya lo tienes.');
    Audio.playUi('error');
    return false;
  }
  // Para upgrades: ¿al máximo? y precio unificado vía getUpgradeCost
  let effectivePrice = item.price;
  if(item.kind === 'upgrade'){
    const up = UPGRADES[item.upgradeKey];
    const cur = Game.upgrades[item.upgradeKey] || 0;
    if(cur >= up.maxLevel){
      showToast('AL MÁXIMO', `${item.name} ya está al nivel máximo.`);
      Audio.playUi('error');
      return false;
    }
    if(typeof getUpgradeCost === 'function'){
      const uCost = getUpgradeCost(item.upgradeKey, cur);
      if(uCost != null) effectivePrice = uCost;
    }
  }
  // ¿Suficientes estrellas corazón?
  if(Game.memoryPoints < effectivePrice){
    showToast('ESTRELLAS INSUFICIENTES',
      `Necesitas ${effectivePrice} ★, tienes ${Game.memoryPoints} ★.`);
    Audio.playUi('error');
    return false;
  }
  // Para cosméticos: ¿ya desbloqueado?
  if(item.kind === 'cosmetic'){
    if((Game.unlockedAccessories[item.cosmeticCat] || []).includes(item.cosmeticId)){
      showToast('YA DESBLOQUEADO', 'Ese accesorio ya lo tienes.');
      Audio.playUi('error');
      return false;
    }
  }

  // === APLICAR COMPRA ===
  // 1. Descontar estrellas corazón
  Game.memoryPoints -= effectivePrice;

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

  // 4. Guardar y sincronizar HUD
  saveGame();
  if(typeof updateHeartStarsHUD === 'function') updateHeartStarsHUD(true);

  // 5. Feedback
  Audio.playUi('buy');
  showToast('COMPRA EXITOSA', `${item.name} adquirido por ${item.price} ★.`);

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
      Audio.playUi('error');
      return;
    }
    // Cura a P1 (y a P2 en co-op) al máximo y muestra el frasco de poción en mano de Nara
    Player.hp = Player.maxHp;
    if(Game.coopMode) Player2.hp = Player2.maxHp;
    Game._naraHeldObj = 'potion';
    Game._naraHeldTimer = 55;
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
      closeShop();
    });
  }
  document.querySelectorAll('[data-shop-category]').forEach(button=>button.addEventListener('click',()=>setShopCategory(button.dataset.shopCategory)));
}
