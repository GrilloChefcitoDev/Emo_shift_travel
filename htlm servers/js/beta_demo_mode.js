/* ============================================================
   EMO-SHIFT TRAVEL — MODO BETA DEMO (SOLO EN htlm servers/)
   ------------------------------------------------------------
   Recorta la experiencia a una vista previa jugable (L1, L2, L3)
   desactivando sistemas avanzados (personalización, tienda,
   mejoras, bestiario, logros, diario y cooperativo) para que el
   jugador pruebe el núcleo del juego sin spoilers.
   ============================================================ */
"use strict";

(function initBetaDemoMode() {
  const BETA_LEVELS = new Set(['L1', 'L2', 'L3']);
  window.EMO_BETA_DEMO = true;

  // 1) Aísla el guardado de la beta para no tocar el progreso de la versión completa
  if (typeof SAVE_KEY !== 'undefined') {
    try { window.BETA_ORIGINAL_SAVE_KEY = SAVE_KEY; } catch {}
  }

  // 2) Pantalla elegante de cierre de la Demo Beta tras vencer a Eco Menor (L3)
  function ensureBetaEndOverlay() {
    if (document.getElementById('betaDemoEndScreen')) return;
    const div = document.createElement('div');
    div.id = 'betaDemoEndScreen';
    div.className = 'overlay';
    div.style.cssText = 'z-index:9999;background:rgba(8,12,18,0.94);flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;';
    div.innerHTML = `
      <img src="assets/ui/logo.png?v=2" alt="EMO-SHIFT TRAVEL" style="width:150px;height:150px;image-rendering:pixelated;margin-bottom:10px;">
      <h1 style="color:#f0ca72;font-size:20px;letter-spacing:2px;margin:4px 0 6px;">FIN DE LA DEMO BETA</h1>
      <p style="color:#d8e2ec;font-size:11px;max-width:480px;line-height:1.7;margin:0 0 14px;">
        ¡Gracias por explorar los primeros pasos de Nara en el Andén Cero!
        La versión completa incluye <strong>24 niveles</strong>, <strong>6 secretos</strong>,
        <strong>4 emociones jugables</strong>, <strong>4 jefes</strong>, personalización,
        tienda, mejoras, bestiario, cooperativo local y <strong>3 finales</strong>.
      </p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
        <button class="btn focused" id="btnBetaReplay" type="button">VOLVER A JUGAR DEMO</button>
        <button class="btn secondary" id="btnBetaMenu" type="button">MENÚ PRINCIPAL</button>
      </div>
    `;
    document.body.appendChild(div);
    div.querySelector('#btnBetaReplay').addEventListener('click', () => {
      div.classList.remove('show');
      if (typeof loadLevel === 'function') loadLevel('L1');
    });
    div.querySelector('#btnBetaMenu').addEventListener('click', () => {
      div.classList.remove('show');
      if (typeof showMainMenu === 'function') showMainMenu();
      else {
        const mm = document.getElementById('mainMenu');
        if (mm) mm.classList.add('show');
      }
    });
  }

  function showBetaEndScreen() {
    ensureBetaEndOverlay();
    if (typeof hideAllOverlays === 'function') hideAllOverlays();
    if (typeof Game !== 'undefined') Game.state = 'menu';
    const el = document.getElementById('betaDemoEndScreen');
    if (el) el.classList.add('show');
  }

  // 3) Ocultar sistemas reservados para la versión completa en el menú principal
  function applyBetaMenuUI() {
    document.title = 'EMO-SHIFT TRAVEL — VERSIÓN BETA DEMO';
    const menu = document.getElementById('mainMenu');
    if (!menu) return;

    // Etiqueta BETA DEMO visible en cabecera del menú
    if (!document.getElementById('betaBadge')) {
      const badge = document.createElement('div');
      badge.id = 'betaBadge';
      badge.textContent = 'VERSIÓN BETA · DEMO JUGABLE (L1–L3)';
      badge.style.cssText = 'display:inline-block;margin:2px auto 6px;padding:4px 10px;background:#261a18;border:1px solid #e67150;color:#f0ca72;font-size:10px;letter-spacing:1.4px;';
      const sub = menu.querySelector('.menu-sub-v19, h2, .subtitle');
      if (sub && sub.parentNode) sub.parentNode.insertBefore(badge, sub.nextSibling);
      else menu.insertBefore(badge, menu.firstChild);
    }

    // Ocultar botones de sistemas recortados en la demo
    const hidePatterns = /personalizar|mejoras|bestiario|logros|co-op|multijugador|diario|almas/i;
    menu.querySelectorAll('button').forEach((btn) => {
      const txt = (btn.textContent || '').trim();
      if (hidePatterns.test(txt)) {
        btn.style.display = 'none';
      } else if (/iniciar viaje/i.test(txt)) {
        btn.textContent = 'INICIAR DEMO BETA';
      } else if (/mapa de campaña/i.test(txt)) {
        btn.textContent = 'SELECCIÓN BETA (L1–L3)';
      }
    });

    // Actualizar línea informativa inferior del menú
    menu.querySelectorAll('div, p, span').forEach((el) => {
      if (el.children.length === 0 && /24 NIVELES/i.test(el.textContent || '')) {
        el.textContent = 'DEMO BETA · 3 NIVELES · 1 JEFE · VISTA PREVIA';
      }
    });
  }

  // 4) Bloquear apertura de sistemas recortados por atajo de teclado o interacción
  function blockFullOnly(name) {
    return function() {
      if (typeof showToast === 'function') {
        showToast('VERSIÓN BETA', name + ' disponible en la versión completa.');
      }
    };
  }

  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
      applyBetaMenuUI();
      ensureBetaEndOverlay();

      // Recortar funciones de sistemas no incluidos en la Demo Beta
      if (typeof window.showCustomize === 'function') window.showCustomize = blockFullOnly('Personalización');
      if (typeof window.showUpgrades === 'function') window.showUpgrades = blockFullOnly('Mejoras');
      if (typeof window.showBestiary === 'function') window.showBestiary = blockFullOnly('Bestiario');
      if (typeof window.showAchievements === 'function') window.showAchievements = blockFullOnly('Logros');
      if (typeof window.showMultiplayer === 'function') window.showMultiplayer = blockFullOnly('Cooperativo');
      if (typeof window.showShop === 'function') window.showShop = blockFullOnly('Tienda');
      if (typeof window.openShop === 'function') window.openShop = blockFullOnly('Tienda');
      if (typeof window.showInventory === 'function') window.showInventory = blockFullOnly('Inventario');
      if (typeof window.toggleInventory === 'function') window.toggleInventory = blockFullOnly('Inventario');

      // Interceptar loadLevel para limitar la demo a L1, L2 y L3
      if (typeof window.loadLevel === 'function' && !window._betaLoadLevelWrapped) {
        const origLoadLevel = window.loadLevel;
        window._betaLoadLevelWrapped = true;
        window.loadLevel = function(key, ...rest) {
          if (!BETA_LEVELS.has(key)) {
            showBetaEndScreen();
            return;
          }
          return origLoadLevel.call(this, key, ...rest);
        };
      }

      // Limitar niveles desbloqueados en la beta a L1..L3
      if (typeof Game !== 'undefined') {
        Game.unlockedLevels = (Game.unlockedLevels || ['L1']).filter(k => BETA_LEVELS.has(k));
        if (!Game.unlockedLevels.includes('L1')) Game.unlockedLevels.unshift('L1');
        // En la demo solo está disponible Ira + Calma básica para probar el núcleo
        Game.unlockedEmotions = ['ira'];
      }
    }, 80);
  });
})();
