/* ============================================================
   EMO-SHIFT TRAVEL v5.0 — MÓDULO 24: ACHIEVEMENTS
   Módulo separado desde index3.html (código original intacto)
   ============================================================ */
"use strict";
// ============================================================
// MÓDULO 24: ACHIEVEMENTS
// ============================================================
function showAchievements(){
  hideAllOverlays();
  const grid = document.getElementById('achGrid');
  grid.innerHTML = '';
  let unlockedCount = 0;
  for(const ach of ACHIEVEMENTS){
    const card = document.createElement('div');
    card.className = 'ach-card';
    const unlocked = !!Game.achievements[ach.id];
    if(unlocked) { card.classList.add('unlocked'); unlockedCount++; }
    card.setAttribute('aria-label', `${ach.name}. ${ach.desc}. ${unlocked ? 'Conseguido' : 'Bloqueado'}`);
    const icon = document.createElement('div'); icon.className = 'ach-icon'; icon.setAttribute('aria-hidden','true'); icon.textContent = ach.icon;
    const info = document.createElement('div'); info.className = 'ach-info';
    const title = document.createElement('h4'); title.textContent = ach.name;
    const desc = document.createElement('p'); desc.textContent = ach.desc;
    const state = document.createElement('span'); state.className = 'ach-state'; state.textContent = unlocked ? 'CONSEGUIDO' : 'POR CONSEGUIR';
    info.append(title, desc, state); card.append(icon, info);
    grid.appendChild(card);
  }
  document.getElementById('achSubtitle').textContent = unlockedCount + '/' + ACHIEVEMENTS.length + ' DESBLOQUEADOS';
  document.getElementById('achievementsScreen').classList.add('show');
}

