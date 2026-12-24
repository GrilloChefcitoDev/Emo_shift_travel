/* ============================================================
   EMO-SHIFT TRAVEL v5.0 — MÓDULO 25: UPGRADES
   Módulo separado desde index3.html (código original intacto)
   ============================================================ */
"use strict";
// ============================================================
// MÓDULO 25: UPGRADES
// ============================================================
function showUpgrades(){
  hideAllOverlays();
  document.getElementById('upgPts').textContent = 'ESTRELLAS CORAZÓN: ' + Game.memoryPoints + ' ★';
  const grid = document.getElementById('upgGrid');
  grid.innerHTML = '';
  for(const [key, upg] of Object.entries(UPGRADES)){
    const card = document.createElement('div');
    card.className = 'upg-card';
    const level = Game.upgrades[key] || 0;
    if(level >= upg.maxLevel) card.classList.add('maxed');
    let pips = '';
    for(let i=0;i<upg.maxLevel;i++) pips += '<div class="upg-pip'+(i<level?' filled':'')+'"></div>';
    const rawCost = typeof getUpgradeCost === 'function' ? getUpgradeCost(key, level) : (level < upg.maxLevel ? upg.costs[level] : null);
    const cost = rawCost != null ? rawCost : 'MAX';
    const canBuy = rawCost != null && Game.memoryPoints >= rawCost;
    card.innerHTML = '<h4>'+upg.name+'</h4><p>'+upg.desc+'</p><div class="upg-level">'+pips+'</div><div class="upg-cost">Costo: '+cost+(rawCost == null?'':' ★')+'</div>';
    if(rawCost != null){
      const btn = document.createElement('button');
      btn.className = 'btn small';
      btn.textContent = 'MEJORAR';
      btn.disabled = !canBuy;
      btn.addEventListener('click', () => {
        if(canBuy){
          Game.memoryPoints -= rawCost;
          Game.upgrades[key] = level + 1;
          Audio.playUi('buy');
          if(typeof updateHeartStarsHUD === 'function') updateHeartStarsHUD(true);
          showToast('MEJORA COMPRADA', upg.name + ' nivel ' + (level+1), true);
          saveGame();
          showUpgrades();
        } else {
          Audio.playUi('error');
        }
      });
      card.appendChild(btn);
    }
    grid.appendChild(card);
  }
  document.getElementById('upgradesScreen').classList.add('show');
}

