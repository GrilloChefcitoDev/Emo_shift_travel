/* ============================================================
   EMO-SHIFT TRAVEL v9.2 — BOOT / arranque del juego
   ------------------------------------------------------------
   v9.2 — Cambios respecto a v9.1:
   • El escalado ya NO usa transform:scale() (que dejaba huecos en
     el layout). Ahora CSS define #gameContainer con width =
     min(100vw, 100vh*16/9) y aspect-ratio:16/9. El canvas se
     dibuja a 100% del contenedor (CSS width/height) mientras su
     resolución interna sigue siendo 960×540 (atributos width/height
     del elemento). El navegador reescala con pixelated y la
     interpolación es nítida en cualquier viewport.
   • resizeGame() ahora solo (a) muestra/oculta el aviso "ventana
     demasiado pequeña" bajo 480×270 y (b) fuerza un re-render
     inmediato para que el primer frame tras el cambio de tamaño no
     se quede en blanco. No toca transform ni style del contenedor.
   • Añadido limpieza de keys/justPressed en window.blur y
     visibilitychange (evita teclas "pegadas" al cambiar de pestaña).
   ============================================================ */
"use strict";

// v9.2: si el viewport es menor que 480×270 px, muestra el aviso
// de "ventana demasiado pequeña" y NO actualiza el mundo. La lógica
// del juego se pausa hasta que el viewport vuelva a ser válido.
function isViewportValid(){
  return window.innerWidth >= 480 && window.innerHeight >= 270;
}

function updateTooSmallNotice(){
  const el = document.getElementById('tooSmallNotice');
  if(!el) return;
  if(isViewportValid()) el.classList.remove('show');
  else el.classList.add('show');
}

// v9.2: ya no aplica transform. El CSS hace todo el trabajo.
// Solo mantiene el aviso de "ventana demasiado pequeña" y fuerza
// un re-render del HUD para evitar el primer frame en blanco.
function resizeGame(){
  updateTooSmallNotice();
}

window.addEventListener('resize', resizeGame);
window.addEventListener('orientationchange', resizeGame);

// v9.2 FIX P2 (teclas pegadas): si el usuario cambia de pestaña o
// la ventana pierde el foco, limpiamos todas las teclas pulsadas y
// pending remap. Así no queda velocidad residual ni menús abiertos
// al volver. PERO NO pausamos el audio ni el juego.
function clearAllInput(){
  for(const k in keys) keys[k] = false;
  for(const k in justPressed) justPressed[k] = false;
  pendingRemap = null;
}
window.addEventListener('blur', clearAllInput);
document.addEventListener('visibilitychange', () => {
  if(document.hidden) clearAllInput();
  // v13.20: NO pausar audio al cambiar de pestaña. Solo reanudar al volver.
  if(!document.hidden && typeof Audio !== 'undefined'){
    Audio.init();
    Audio.resume();
  }
});

// v13.20: Activar audio INMEDIATAMENTE al cargar la página.
// Los navegadores requieren un gesto del usuario para iniciar audio,
// así que escuchamos el PRIMER click o tecla en toda la página.
(function autoStartAudio(){
  function startAudio(){
    if(typeof Audio !== 'undefined'){
      Audio.init();
      Audio.resume();
    }
    // Solo necesitamos el primer gesto
    document.removeEventListener('click', startAudio);
    document.removeEventListener('keydown', startAudio);
    document.removeEventListener('touchstart', startAudio);
  }
  document.addEventListener('click', startAudio);
  document.addEventListener('keydown', startAudio);
  document.addEventListener('touchstart', startAudio);
  // También intentar iniciar inmediatamente (algunos navegadores lo permiten)
  if(typeof Audio !== 'undefined'){
    try { Audio.init(); Audio.resume(); } catch(e){}
  }
})();

initUI();
// v9.6 — Inicializar listeners de la tienda
initShopUI();
// v11 — Listener del botón VOLVER del inventario
(function(){
  const btn = document.getElementById('btnCloseInv');
  if(btn && typeof closeInventory === 'function'){
    btn.addEventListener('click', () => {
      Audio.sfx('menu');
      closeInventory();
    });
  }
})();
showMainMenu();
resizeGame();
requestAnimationFrame(loop);
