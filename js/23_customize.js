/* ============================================================
   EMO-SHIFT TRAVEL v9.0 — MÓDULO 23: PERSONALIZACIÓN
   ------------------------------------------------------------
   Pantalla "PERSONALIZAR": vista previa en vivo del sprite real
   de Nara + las 3 categorías del guardarropa (05_sprites.js):
     outfit / scarf / hat

   CÓMO AÑADIR ROPA NUEVA:
   1. Añade la paleta en 05_nara_data.js (outfits/scarves).
   2. Añade la entrada en WARDROBE.<categoría> (05_sprites.js).
   Nada más: esta pantalla la lista automáticamente.
   Las prendas con cost > 0 se compran con puntos de memoria (◆).
   ============================================================ */
"use strict";

// Categorías que se muestran y su título legible
const CUSTOM_CATEGORIES = [
  ['outfit', 'ATUENDO'],
  ['scarf',  'BUFANDA'],
  ['hat',    'GORRO'],
];

// Abre la pantalla de personalización
// v11.1 — La personalización visual está marcada como PRÓXIMAMENTE
// porque el anclaje de accesorios (gorros, coronas) sobre el sprite
// dibujado a mano de Nara es inestable: la corona flotaba muy por
// encima de la cabeza (ver captura 234732.png del prompt v11).
// En vez de mostrar una pantalla rota, mostramos un panel informativo
// y conservamos los datos, recursos y guardados para retomarlo.
function showCustomize(){
  hideAllOverlays();
  const screen = document.getElementById('customizeScreen');
  // Oculta la grilla de opciones vieja (si existe) y muestra el mensaje
  const grid = screen.querySelector('.custom-grid');
  if(grid) grid.style.display = 'none';
  let msg = document.getElementById('customComingSoon');
  if(!msg){
    msg = document.createElement('div');
    msg.id = 'customComingSoon';
    msg.className = 'coming-soon-panel';
    msg.innerHTML = `
      <div class="cs-icon">◆</div>
      <h3 style="margin-top:18px; color:#f4c842;">PRÓXIMAMENTE</h3>
      <p style="max-width:520px; margin:14px auto 0; line-height:1.55;">
        La personalización visual (atuendos, bufandas, gorros) vuelve en
        una próxima actualización. Estamos puliendo el anclaje de los
        accesorios sobre el sprite de Nara para que cada pieza se vea
        bien en reposo, salto, caída y dash, sin que floten sobre la
        cabeza ni se desvíen al cambiar de emoción.
      </p>
      <p style="margin-top:14px; color:#9a8ac4; font-size:0.9em;">
        Tus prendas desbloqueadas, puntos de memoria y guardados se
        conservan. No se pierde progreso.
      </p>
      <p style="margin-top:10px; color:#5a5070; font-size:0.85em;">
        El inventario (tecla I / TAB) y los consumibles de la tienda
        siguen funcionando con normalidad.
      </p>
    `;
    screen.appendChild(msg);
  }
  msg.style.display = 'block';
  document.getElementById('customizeScreen').classList.add('show');
}

// Dibuja todos los grupos de prendas en el panel de opciones
function renderCustomizeOptions(){
  const panel = document.getElementById('customOptions');
  panel.innerHTML = '';
  for(const [type, label] of CUSTOM_CATEGORIES){
    const group = document.createElement('div'); group.className = 'opt-group';
    const h4 = document.createElement('h4'); h4.textContent = label;
    group.appendChild(h4);
    const items = document.createElement('div'); items.className = 'opt-items';
    for(const item of WARDROBE[type]){
      const el = document.createElement('div');
      el.className = 'opt-item';
      const unlocked = Game.unlockedAccessories[type] && Game.unlockedAccessories[type].includes(item.id);
      if(!unlocked) el.classList.add('locked');
      if(Game.accessory[type] === item.id) el.classList.add('selected');
      // muestra de color para bufandas (usa la paleta real de NARA_DATA)
      if(type === 'scarf' && item.id !== 'default' && NARA_DATA.scarves[item.id]){
        const c = NARA_DATA.scarves[item.id].F;
        const sw = document.createElement('span');
        sw.style.cssText = 'display:inline-block;width:8px;height:8px;margin-right:4px;vertical-align:middle;background:rgb('+c[0]+','+c[1]+','+c[2]+');border:1px solid rgba(0,0,0,.4);';
        el.appendChild(sw);
      }
      const name = item.name || OUTFIT_NAMES[item.id] || SCARF_NAMES[item.id] || item.id;
      el.appendChild(document.createTextNode(name + (unlocked ? '' : ' ('+item.cost+'◆)')));
      el.addEventListener('click', () => {
        if(!unlocked){
          if(Game.memoryPoints >= item.cost){
            Game.memoryPoints -= item.cost;
            Game.unlockedAccessories[type].push(item.id);
            Audio.sfx('upgrade');
            showToast('PRENDA COMPRADA', name, true);
            saveGame();
          } else {
            Audio.sfx('menu');
            showToast('PUNTOS INSUFICIENTES', 'Necesitas '+item.cost+' puntos de memoria');
            return;
          }
        }
        Game.accessory[type] = item.id;
        Audio.sfx('menuSelect');
        saveGame();
        renderCustomizeOptions();
        updateCustomPreview();
      });
      items.appendChild(el);
    }
    group.appendChild(items);
    panel.appendChild(group);
  }
  const pts = document.createElement('div');
  pts.style.color = 'var(--gold)';
  pts.style.fontSize = '12px';
  pts.style.textAlign = 'center';
  pts.style.marginTop = '8px';
  pts.textContent = 'PUNTOS: ' + Game.memoryPoints;
  panel.appendChild(pts);
}

// Vista previa grande del personaje con el look actual (animada, 4x).
// Usa el motor nuevo: el frame es 40x36, así que el canvas es más alto.
function updateCustomPreview(){
  const cv = document.getElementById('customPreview');
  const cctx = cv.getContext('2d');
  cctx.imageSmoothingEnabled = false;   // píxeles nítidos
  cctx.clearRect(0,0,cv.width,cv.height);
  // Fondo plano con marcas de estación en un verde mineral apagado.
  cctx.fillStyle='#202932';cctx.fillRect(0,0,cv.width,cv.height);
  for(let i=0;i<16;i++){
    cctx.fillStyle = 'rgba(109,155,140,0.28)';
    cctx.fillRect((i*31)%cv.width, (i*53)%cv.height, 2, 2);
  }
  // Suelo
  cctx.fillStyle = 'rgba(0,0,0,0.45)';
  cctx.fillRect(cv.width/2-40, cv.height-18, 80, 3);
  // Nara: drawNara ancla a los PIES del hitbox (18x26 * escala base 1.35
  // interna) — aquí pasamos scale=2.2 extra para la vista previa.
  const scale = 2.2;
  const footY = cv.height - 18;
  const hitH = NARA_HITBOX_H * scale;
  drawNara(cctx, cv.width/2 - (NARA_HITBOX_W*scale)/2, footY - hitH,
    'idle', Game.time*0.5, 'neutral', 1, 1, scale, Game.accessory, null);
  // Nombre del atuendo equipado
  cctx.fillStyle = 'rgba(244,232,208,.75)';
  cctx.font = '8px "Silkscreen",monospace';
  cctx.textAlign = 'center';
  const it = wardrobeItem('outfit', Game.accessory.outfit);
  cctx.fillText((it && it.name || '').toUpperCase(), cv.width/2, 14);
}
