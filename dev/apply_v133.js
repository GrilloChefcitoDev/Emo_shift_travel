const fs=require('fs');
const patch=(file,fn)=>{let s=fs.readFileSync(file,'utf8');const before=s;s=fn(s);if(s!==before)fs.writeFileSync(file,s,'utf8');else console.log('No change:',file)};
patch('index.html',s=>{
  s=s.replace('<title>EMO-SHIFT TRAVEL — Viaje de Recuerdos v13.0</title>','<title>EMO-SHIFT TRAVEL — Viaje de Recuerdos v13.3</title>');
  s=s.replace(/\s*<div class="controls-hint" id="ctrlHint"[\s\S]*?<\/div>/,'');
  const pause=/  <!-- PAUSE -->[\s\S]*?  <!-- CINEMATIC -->/;
  const pauseMarkup=`  <!-- PAUSE -->
  <div class="overlay" id="pauseScreen">
    <div class="pause-card">
      <div class="screen-kicker">ANDÉN EN PAUSA</div>
      <h1>PAUSA</h1>
      <p class="pause-copy">El viaje espera. Consulta las teclas y vuelve cuando estés listo.</p>
      <div class="pause-content">
        <section class="pause-controls-panel" aria-labelledby="pauseControlsTitle">
          <h2 id="pauseControlsTitle">GUÍA DE TECLAS</h2>
          <div class="pause-controls-grid" id="pauseControls"></div>
          <p class="pause-remap-note">Puedes cambiar cualquier tecla desde CONTROLES.</p>
        </section>
        <div class="pause-actions">
          <button class="btn focused" id="btnResume">REANUDAR</button>
          <button class="btn" id="btnPauseOptions">OPCIONES</button>
          <button class="btn" id="btnPauseControls">CAMBIAR CONTROLES</button>
          <button class="btn" id="btnRestartLevel">REINICIAR NIVEL</button>
          <button class="btn danger" id="btnQuitToMenu">VOLVER AL MENÚ</button>
        </div>
      </div>
    </div>
  </div>

  <!-- CINEMATIC -->`;
  s=s.replace(pause,pauseMarkup);
  const inv=/  <!-- INVENTORY \(v11\)[\s\S]*?  <!-- CREDITS -->/;
  const invMarkup=`  <!-- INVENTORY: pausa translúcida sobre el mundo, sin ranuras vacías -->
  <div class="overlay" id="inventoryScreen" aria-label="Inventario; el mundo permanece visible detrás">
    <div class="inv-panel">
      <div class="screen-kicker">OBJETOS DE VIAJE</div>
      <h1>INVENTARIO</h1>
      <h2>TUS OBJETOS</h2>
      <div class="inv-grid" id="invGrid"></div>
      <div class="inv-tip" id="invTip" aria-live="polite">Elige un objeto para ver qué hace.</div>
      <div class="inv-stats">
        <span>VIDA <strong id="invLife">3/3</strong></span>
        <span>MEMORIA <strong id="invPts">0 pts</strong></span>
        <span>FRAGMENTOS <strong id="invFrag">0/0</strong></span>
      </div>
      <button class="btn secondary" id="btnCloseInv">CERRAR · TAB / I / ESC</button>
    </div>
  </div>

  <!-- CREDITS -->`;
  s=s.replace(inv,invMarkup);
  const credits=/  <!-- CREDITS -->[\s\S]*?<\/div>\n<div id="tooSmallNotice">/;
  const creditsMarkup=`  <!-- CREDITS -->
  <div class="overlay" id="creditsScreen">
    <div class="credits-content">
      <div class="logo-final">EMO-SHIFT TRAVEL</div>
      <div class="credit-section"><div class="credit-role">CONCEPTO E HISTORIA</div><div class="credit-name">JHON DIDIER URBANO HERNANDEZ</div><div class="credit-detail">Concepto original · historia · personajes · universo</div></div>
      <div class="credit-section"><div class="credit-role">DISEÑO Y DIRECCIÓN</div><div class="credit-name">GRILLO STUDIO</div><div class="credit-detail">Diseño de juego · dirección artística · niveles</div></div>
      <div class="credit-section"><div class="credit-role">ARTE Y ANIMACIÓN</div><div class="credit-name">AUTOR · OPENAI · Z.AI · PIXELLAB</div><div class="credit-detail">Sprites originales y elementos generados o asistidos. Recursos externos de itch.io: autoría y licencia por confirmar.</div></div>
      <div class="credit-section"><div class="credit-role">DESARROLLO</div><div class="credit-name">GRILLO STUDIO · OPENAI · Z.AI</div><div class="credit-detail">Programación y asistencia de desarrollo.</div></div>
      <div class="credit-section"><div class="credit-role">MÚSICA Y AUDIO</div><div class="credit-name">GOOGLE FLOW MUSIC · OPENAI</div><div class="credit-detail">Piezas y efectos producidos para el proyecto; confirmar los créditos de cada pista antes de distribuir.</div></div>
      <div class="credit-section"><div class="credit-role">EQUIPO</div><div class="credit-name">CAMILA CASTRO · NATALIA CAICEDO · KEVIN MONTOYA</div><div class="credit-detail">Diseño · Arte · Programación</div></div>
      <div class="credit-section"><div class="credit-role">RECURSOS EXTERNOS</div><div class="credit-detail">Algunos elementos vienen de itch.io. Sus creadores y licencias se identificarán en el registro de recursos cuando se recuperen las páginas originales.</div></div>
      <div class="credit-section"><div class="credit-detail">© 2026 Grillo Studio</div></div>
    </div>
    <button class="btn secondary" id="btnBackFromCredits">VOLVER AL MENÚ</button>
  </div>
</div>
<div id="tooSmallNotice">`;
  s=s.replace(credits,creditsMarkup);
  return s;
});
patch('js/20_screens.js',s=>{
  s=s.replace("  document.getElementById('ctrlHint').style.display = 'none';\n",'');
  s=s.replace("  document.getElementById('ctrlHint').style.display = 'block';\n",'');
  const start=s.indexOf('  // ---- tarjetas agrupadas por mundo ----');
  const end=s.indexOf('\n}\n\n// Lanza un nivel concreto',start);
  if(start<0||end<0) throw Error('Level map block not found');
  const block=`  // Mapa de viaje vertical: el zigzag comunica progreso y los capítulos dan contexto.
  let lastTrack = null, trackNode = 0, chapterCount = {};
  const worldNames = {1:'EL ANDÉN',2:'AGUAS Y REFLEJOS',3:'VOCES Y MEMORIA',4:'AIRE Y DECISIONES',5:'EL OTRO LADO'};
  const map = document.createElement('div'); map.className = 'journey-map';
  keys.forEach((k) => {
    const lvl = LEVELS[k];
    const track = lvl.isSecret ? 'secret' : (lvl.isRoute ? 'route' : 'world-' + lvl.world);
    if(track !== lastTrack){
      lastTrack = track; trackNode = 0;
      const title = lvl.isSecret ? 'DESVÍOS OCULTOS' : (lvl.isRoute ? 'CAMINOS ALTERNOS' : ('CAPÍTULO ' + lvl.world + ' · ' + (worldNames[lvl.world] || 'ESTACIÓN')));
      const chapter = document.createElement('div'); chapter.className = 'journey-chapter ' + track;
      chapter.innerHTML = '<span class="chapter-rail"></span><span class="chapter-title">' + title + '</span><span class="chapter-progress"></span>';
      const chapterKeys = keys.filter(key=>{const item=LEVELS[key];return (item.isSecret?'secret':(item.isRoute?'route':'world-'+item.world))===track;});
      chapter.querySelector('.chapter-progress').textContent = chapterKeys.filter(key=>Game.completedLevels.includes(key)).length + ' / ' + chapterKeys.length;
      map.appendChild(chapter);
    }
    const card = document.createElement('button'); card.type='button'; card.className='lvl-card';
    if(lvl.isBoss) card.classList.add('boss');
    if(lvl.isSecret) card.classList.add('secret');
    if(lvl.isRoute) card.classList.add('route');
    const unlocked = Game.unlockedLevels.includes(k), completed = Game.completedLevels.includes(k);
    if(!unlocked) card.classList.add('locked');
    if(completed) card.classList.add('completed');
    if(unlocked && !completed && !map.querySelector('.lvl-card.current')) card.classList.add('current');
    const offsets = [-104,-42,48,112,32,-72];
    card.style.setProperty('--path-offset', offsets[trackNode % offsets.length] + 'px');
    const localStep = String((chapterCount[track]||0)+1).padStart(2,'0'); chapterCount[track]=(chapterCount[track]||0)+1;
    const mark = completed ? '✓' : (lvl.isBoss ? '✦' : (lvl.isSecret ? '◇' : '◆'));
    const name = document.createElement('span'); name.className='lvl-copy';
    name.innerHTML='<span class="lvl-num">' + (lvl.isBoss ? 'ENCUENTRO' : (lvl.isSecret ? 'RECUERDO OCULTO' : 'TRAMO ' + localStep)) + '</span><span class="lvl-name"></span>' + (lvl.subtitle ? '<span class="lvl-sub"></span>' : '') + (lvl.isRoute ? '<span class="lvl-chip">RUTA</span>' : '');
    name.querySelector('.lvl-name').textContent=lvl.name;
    if(lvl.subtitle) name.querySelector('.lvl-sub').textContent=lvl.subtitle;
    const icon=document.createElement('span');icon.className='lvl-mark';icon.textContent=unlocked?mark:'· · ·';
    card.append(icon,name);
    card.setAttribute('aria-label',(unlocked?'Abrir ':'Nivel bloqueado: ')+lvl.name+(completed?', completado':''));
    card.disabled=!unlocked;
    card.addEventListener('click',()=>{
      if(!Game.unlockedLevels.includes(k)) return;
      Audio.init();Audio.resume();Audio.sfx('menuSelect');startLevel(k);
    });
    map.appendChild(card);trackNode++;
  });
  grid.replaceWith(map); map.id='levelGrid';
  screen.classList.add('show');
  screen.scrollTop=0;
  requestAnimationFrame(()=>{const current=map.querySelector('.lvl-card.current')||map.querySelector('.lvl-card.completed:last-of-type')||map.querySelector('.lvl-card');if(current)current.scrollIntoView({block:'center'});});`;
  s=s.slice(0,start)+block+s.slice(end);
  const pauseFn=`
function renderPauseControls(){
  const host=document.getElementById('pauseControls'); if(!host) return;
  host.innerHTML='';
  const actions=['left','right','jump','dash','interact','emotion1','emotion2','emotion3','emotion4','respawn'];
  const labels={left:'Mover izquierda',right:'Mover derecha',jump:'Saltar',dash:'Dash',interact:'Interactuar',emotion1:'Ira',emotion2:'Calma',emotion3:'Miedo',emotion4:'Alegría',respawn:'Reaparecer'};
  const addPlayer=(player,title)=>{
    const group=document.createElement('div');group.className='pause-player-keys';
    const heading=document.createElement('h3');heading.textContent=title;group.appendChild(heading);
    const rows=document.createElement('div');rows.className='pause-key-rows';
    actions.forEach(action=>{const row=document.createElement('div');row.className='pause-key-row';const key=document.createElement('kbd');key.textContent=Controls.primaryLabel(player,action)||'—';const label=document.createElement('span');label.textContent=labels[action];row.append(key,label);rows.appendChild(row);});
    group.appendChild(rows);host.appendChild(group);
  };
  addPlayer('p1','JUGADOR 1');
  if(Game.coopMode&&!Game.onlineCoop)addPlayer('p2','JUGADOR 2');
  const meta=document.createElement('div');meta.className='pause-meta-keys';meta.textContent='Abrir inventario: TAB / I   ·   Pausa: ESC';host.appendChild(meta);
}
`;
  const marker='// Reanuda la partida desde la pausa.';
  if(!s.includes('function renderPauseControls()'))s=s.replace(marker,pauseFn+'\n'+marker);
  s=s.replace("  document.getElementById('pauseScreen').classList.add('show');\n  Audio.sfx('menu');","  renderPauseControls();\n  document.getElementById('pauseScreen').classList.add('show');\n  Audio.sfx('menu');");
  return s;
});
patch('js/33_inventory.js',s=>{
  s=s.replace('Overlay de inventario (grid 3×3). Ranuras 0-2 = consumibles\n   (poción / escudo / vida extra); 3-8 reservadas para objetos\n   de misión.', 'Inventario de 3 consumibles reales; sin ranuras vacías de relleno.\n   Se muestra sobre el mundo y congela la simulación mientras está abierto.');
  s=s.replace('const INV_SLOTS = 9;   // 3×3', 'const INV_SLOTS = 3;   // tres objetos existentes');
  s=s.replace("  if(ov) ov.classList.add('show');\n  renderInventory();", "  if(ov) ov.classList.add('show');\n  renderInventory();");
  s=s.replace("  const defTip = 'Pasa el cursor sobre un objeto para ver su descripción.';", "  const defTip = 'Selecciona un objeto para leer su uso. La partida permanece en pausa.';");
  s=s.replace("`<div class=\"inv-icon\" style=\"color:${item.color}\">${item.icon}</div>` +", "`<img class=\"inv-icon\" src=\"assets/ui/items/${item.key}.svg\" alt=\"\" draggable=\"false\">` +");
  s=s.replace("`<div class=\"inv-icon\" style=\"color:${item.color};opacity:.45\">${item.icon}</div>` +", "`<img class=\"inv-icon empty-icon\" src=\"assets/ui/items/${item.key}.svg\" alt=\"\" draggable=\"false\">` +");
  s=s.replace("      slot.innerHTML = '<span class=\"inv-empty\">— vacío —</span>';", "      slot.innerHTML = '<span class=\"inv-empty\">ESPACIO LIBRE</span>';" );
  return s;
});
patch('js/15_level_manager.js',s=>{
  const old=`// Repinta los pips de vida del HUD según el HP actual del jugador.
function updateHpBar(){
  const hpBar = document.getElementById('hpBar');
  hpBar.innerHTML = '';
  for(let i=0;i<Player.maxHp;i++){
    const pip = document.createElement('div');
    pip.className = 'hp-pip' + (i < Player.hp ? ' filled' : '');
    hpBar.appendChild(pip);
  }
}`;
  const next=`// Corazones pixel-art: la condición se vuelve más frágil al bajar la salud.
function updateHpBar(){
  const hpBar=document.getElementById('hpBar'); if(!hpBar)return;
  hpBar.innerHTML='';
  const ratio=Player.maxHp?Player.hp/Player.maxHp:0;
  const state=ratio>.66?'whole':(ratio>.33?'bandaged':(ratio>0?'cracked':'critical'));
  for(let i=0;i<Player.maxHp;i++){
    const heart=document.createElement('img');
    heart.className='hp-heart'+(i<Player.hp?' filled':' empty');
    heart.src='assets/ui/hearts/heart-'+(i<Player.hp?state:'empty')+'.svg';
    heart.alt=i<Player.hp?'Vida disponible':'Vida perdida';
    heart.draggable=false;
    hpBar.appendChild(heart);
  }
  hpBar.setAttribute('aria-label','Vida '+Player.hp+' de '+Player.maxHp);
}`;
  if(!s.includes(old)) throw Error('hp block not found');
  return s.replace(old,next);
});
patch('js/18_input.js',s=>{
  // Ensure pausing with inventory dismissed works reliably.
  s=s.replace("  if(Game.state === 'playing'){\n    // v11 — ABRIR INVENTARIO", "  if(Game.state === 'playing'){\n    // v13.3 — ABRIR INVENTARIO");
  return s;
});
patch('js/14_render.js',s=>{
  // Enemy contact-shadow ellipses are purely decorative; remove for all species.
  s=s.replace(/\n\s*ctx\.globalAlpha\s*=\s*0\.24;\n\s*ctx\.fillStyle\s*=\s*'#[0-9a-fA-F]+';\n\s*ctx\.beginPath\(\);\s*ctx\.ellipse\(sx, isFly \? sy \+ drawH\*0\.7 : footY \+ 2, drawW\*0\.42, 3, 0, 0, Math\.PI\*2\);\s*ctx\.fill\(\);\s*ctx\.globalAlpha\s*=\s*1;/,'');
  // Boss grounding shadows removed; attack telegraphs and hit effects stay.
  s=s.replace(/\n\s*\/\/ Sombra de proyección\n\s*const gyS = \(Boss\.y \+ Boss\.h \+ 6\) - Game\.camera\.y;\n\s*ctx\.globalAlpha = 0\.35;\n\s*ctx\.fillStyle = '#000';\n\s*ctx\.beginPath\(\); ctx\.ellipse\(cx, gyS, 32, 7, 0, 0, Math\.PI\*2\); ctx\.fill\(\);\n\s*ctx\.globalAlpha = 1;/,'');
  s=s.replace(/\n\s*const gyS = \(Boss\.y \+ Boss\.h \+ 4\) - Game\.camera\.y;\n\s*\/\/ Sombra grande y aplastada\n\s*ctx\.globalAlpha = 0\.55;\n\s*ctx\.fillStyle = '#000';\n\s*ctx\.beginPath\(\); ctx\.ellipse\(cx, gyS, 52, 9, 0, 0, Math\.PI\*2\); ctx\.fill\(\);\n\s*ctx\.globalAlpha = 1;/,'\n  const gyS = (Boss.y + Boss.h + 4) - Game.camera.y;');
  s=s.replace(/\n\s*const gyS = \(Boss\.y \+ Boss\.h \+ 6\) - Game\.camera\.y;\n\s*ctx\.globalAlpha = 0\.30;\n\s*ctx\.fillStyle = '#000';\n\s*ctx\.beginPath\(\); ctx\.ellipse\(cx, gyS, 36, 6, 0, 0, Math\.PI\*2\); ctx\.fill\(\);\n\s*ctx\.globalAlpha = 1;/,'');
  s=s.replace(/\n\s*const gyS = \(Boss\.y \+ Boss\.h \+ 6\) - Game\.camera\.y;\n\s*ctx\.globalAlpha = 0\.50;\n\s*ctx\.fillStyle = '#000';\n\s*ctx\.beginPath\(\); ctx\.ellipse\(cx, gyS, 56, 9, 0, 0, Math\.PI\*2\); ctx\.fill\(\);\n\s*ctx\.globalAlpha = 1;/,'');
  // P2 uses a small stitched bar rather than an oval player halo.
  s=s.replace(/\n\s*\/\/ Aro piedra alrededor \(marcador visual de P2\)[\s\S]*?ctx\.globalAlpha = 1;\n\s*}/,'\n    }');
  return s;
});
patch('js/32_brother_npc.js',s=>{
  // The remembered brother keeps his spiritual halo; its gentle vertical movement distinguishes him from a solid NPC.
  s=s.replace('  const sy = BrotherNPC.y - Game.camera.y;','  const spiritBob = Math.sin(BrotherNPC.animTime * 0.07) * 2;\n  const sy = BrotherNPC.y - Game.camera.y - spiritBob;');
  s=s.replace('const cy = sy - 46;   // encima de la cabeza del sprite 48px','const cy = sy - 46;   // indicador de interacción encima del sprite');
  return s;
});
