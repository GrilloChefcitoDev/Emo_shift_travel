/* ============================================================
   EMO-SHIFT TRAVEL — MÓDULO 48: CANAL DE DISTRIBUCIÓN (DEMO / FULL)
   ------------------------------------------------------------
   Un único código base genera tanto la versión FULL (30 niveles)
   como la DEMO pública de itch.io (arco introductorio L1–L6:
   Andén Cero + Estación Marea + 2 jefes).
   • Bloqueo real en runtime (loadLevel + selector de mapa): no
     depende solo de ocultar botones y resiste llamadas por consola.
   • Guardado 100 % compatible: el progreso de la Demo (L1–L6,
     estrellas y compras) se conserva al pasar a la versión Full.
   • También puede previsualizarse en desarrollo con ?channel=demo.
   ============================================================ */
"use strict";

(function initReleaseChannel() {
  // Valor por defecto en la raíz/build completa; scripts/package-itch-demo.mjs cambia a 'DEMO'
  const BUILD_CHANNEL = 'FULL';

  let activeChannel = BUILD_CHANNEL;
  try {
    const q = new URLSearchParams(window.location.search).get('channel');
    if (q && q.toLowerCase() === 'demo') activeChannel = 'DEMO';
  } catch {}

  const DEMO_ALLOWED_LEVELS = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6'];
  const DEMO_ALLOWED_SET = new Set(DEMO_ALLOWED_LEVELS);

  const EMO_RELEASE = {
    channel: activeChannel,
    isDemo: activeChannel === 'DEMO',
    demoLevels: DEMO_ALLOWED_LEVELS,
    itchUrl: 'https://grillostudio.itch.io/emo-shift-travel',
    isLevelAllowed(key) {
      if (!this.isDemo) return true;
      return DEMO_ALLOWED_SET.has(String(key || ''));
    },
  };
  window.EMO_RELEASE = EMO_RELEASE;

  if (!EMO_RELEASE.isDemo) return;

  // ---------- INTERFAZ Y OUTRO DELIBERADO DE DEMO ----------
  function ensureDemoOutroOverlay() {
    if (document.getElementById('demoEndOverlay')) return;
    const el = document.createElement('div');
    el.id = 'demoEndOverlay';
    el.className = 'overlay';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.style.cssText = 'z-index:9999;background:rgba(7,11,17,0.95);flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;';
    el.innerHTML = `
      <img src="assets/ui/logo.png?v=2" alt="EMO-SHIFT TRAVEL" style="width:168px;height:168px;image-rendering:pixelated;margin-bottom:10px;">
      <div style="color:#e67150;font-size:10px;letter-spacing:2px;margin-bottom:4px;">FIN DEL ARCO DE DEMO (L1 – L6)</div>
      <h1 style="color:#f0ca72;font-size:20px;letter-spacing:2px;margin:0 0 10px;">EL VIAJE CONTINÚA</h1>
      <p style="color:#d6e2ec;font-size:11px;max-width:500px;line-height:1.75;margin:0 0 12px;">
        Has cruzado el <strong>Andén Cero</strong> y la <strong>Estación Marea</strong>.
        Tu progreso dentro de la demo queda guardado y es compatible con la versión completa,
        que continúa con <strong>24 niveles</strong>, <strong>6 secretos</strong>,
        <strong>4 emociones</strong>, <strong>4 jefes</strong> y <strong>3 finales</strong>.
      </p>
      <p style="color:#9eb2c2;font-size:10px;max-width:460px;line-height:1.6;margin:0 0 16px;">
        Sigue el proyecto en itch.io para enterarte del lanzamiento completo y cuéntanos qué te pareció la demo.
      </p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
        <button class="btn focused" id="btnDemoReplay" type="button">SEGUIR EXPLORANDO DEMO</button>
        <button class="btn secondary" id="btnDemoMenu" type="button">MENÚ PRINCIPAL</button>
      </div>
    `;
    document.body.appendChild(el);
    el.querySelector('#btnDemoReplay').addEventListener('click', () => {
      el.classList.remove('show');
      if (typeof loadLevel === 'function') loadLevel('L1');
    });
    el.querySelector('#btnDemoMenu').addEventListener('click', () => {
      el.classList.remove('show');
      if (typeof showMainMenu === 'function') showMainMenu();
      else {
        const mm = document.getElementById('mainMenu');
        if (mm) mm.classList.add('show');
      }
    });
  }

  function showDemoOutro() {
    ensureDemoOutroOverlay();
    if (typeof hideAllOverlays === 'function') hideAllOverlays();
    if (typeof Game !== 'undefined') Game.state = 'menu';
    const el = document.getElementById('demoEndOverlay');
    if (el) el.classList.add('show');
  }
  window.showDemoOutro = showDemoOutro;

  function applyDemoMenuBranding() {
    document.title = 'EMO-SHIFT TRAVEL — DEMO OFICIAL';
    const menu = document.getElementById('mainMenu');
    if (!menu) return;
    if (!document.getElementById('demoChannelBadge')) {
      const b = document.createElement('div');
      b.id = 'demoChannelBadge';
      b.textContent = 'DEMO OFICIAL · 6 NIVELES · 2 REGIONES · 2 JEFES';
      b.style.cssText = 'display:inline-block;margin:2px auto 6px;padding:4px 10px;background:#1a222d;border:1px solid #f0ca72;color:#f0ca72;font-size:10px;letter-spacing:1.2px;';
      const sub = menu.querySelector('.menu-sub-v19, h2, .subtitle');
      if (sub && sub.parentNode) sub.parentNode.insertBefore(b, sub.nextSibling);
      else menu.insertBefore(b, menu.firstChild);
    }
    menu.querySelectorAll('div, p, span').forEach((el) => {
      if (el.children.length === 0 && /24 NIVELES/i.test(el.textContent || '')) {
        el.textContent = 'DEMO ITCH.IO · L1–L6 JUGABLES · RESTO EN VERSIÓN COMPLETA';
      }
    });
  }

  // Marca visualmente niveles reservados en el mapa de campaña
  function decorateDemoMapLocks() {
    const grid = document.getElementById('levelGrid');
    if (!grid) return;
    grid.querySelectorAll('[data-level], button').forEach((node) => {
      const lv = node.dataset && node.dataset.level;
      if (lv && !EMO_RELEASE.isLevelAllowed(lv)) {
        node.classList.add('locked');
        node.title = 'Disponible en la versión completa';
        if (!node.querySelector('.demo-lock-tag')) {
          const tag = document.createElement('span');
          tag.className = 'demo-lock-tag';
          tag.textContent = 'VERSIÓN COMPLETA';
          tag.style.cssText = 'display:block;font-size:8px;color:#e67150;margin-top:2px;letter-spacing:0.6px;';
          node.appendChild(tag);
        }
      }
    });
  }

  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
      applyDemoMenuBranding();
      ensureDemoOutroOverlay();

      // 1) Bloqueo duro en loadLevel (impide abrir L7+ o S1+ incluso desde consola/URL)
      if (typeof window.loadLevel === 'function' && !window._demoChannelWrapped) {
        const origLoad = window.loadLevel;
        window._demoChannelWrapped = true;
        window.loadLevel = function(key, ...rest) {
          if (!EMO_RELEASE.isLevelAllowed(key)) {
            if (typeof showToast === 'function') {
              showToast('DISPONIBLE EN VERSIÓN COMPLETA', 'La demo incluye los niveles L1–L6.');
            }
            showDemoOutro();
            return false;
          }
          return origLoad.call(this, key, ...rest);
        };
      }

      // 2) Decorar mapa al abrir selector de niveles
      if (typeof window.showLevelSelect === 'function' && !window._demoMapWrapped) {
        const origMap = window.showLevelSelect;
        window._demoMapWrapped = true;
        window.showLevelSelect = function(...args) {
          const r = origMap.apply(this, args);
          setTimeout(decorateDemoMapLocks, 30);
          return r;
        };
      }

      // 3) Nunca marcar niveles reservados como completados ni desbloqueados dentro de la Demo
      if (typeof Game !== 'undefined') {
        Game.unlockedLevels = (Game.unlockedLevels || ['L1']).filter(k => EMO_RELEASE.isLevelAllowed(k));
        if (!Game.unlockedLevels.includes('L1')) Game.unlockedLevels.unshift('L1');
      }
    }, 60);
  });
})();
