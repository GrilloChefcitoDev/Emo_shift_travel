/* ============================================================
   EMO-SHIFT TRAVEL v5.0 — MÓDULO 15: GESTIÓN DE NIVELES
   Módulo separado desde index3.html (código original intacto)
   ============================================================ */
"use strict";
// ============================================================
// MÓDULO 15: GESTIÓN DE NIVELES
// ============================================================
function findGroundSupport(data, x, fromY){
  const maxX=data[0].length-1;
  const start=Math.max(0, Math.min(maxX, x));
  for(let radius=0;radius<=10;radius++){
    const candidates=radius===0?[start]:[start-radius,start+radius];
    for(const tx of candidates){
      if(tx<0||tx>maxX) continue;
      for(let ty=Math.max(0,fromY+1);ty<data.length;ty++){
        if(data[ty][tx]==='#'||data[ty][tx]==='B') return {tx,ty};
      }
    }
  }
  return null;
}

function loadLevel(key){
  if(!LEVELS[key]){
    console.error('No se puede cargar un nivel inexistente:', key);
    Game.state = 'menu';
    showLevelSelect();
    return;
  }
  Game.levelKey = key;
  Game.currentLevel = LEVELS[key];
  Game.tutorialSigns=(Game.currentLevel.tutorialSigns||[]).map(sign=>{
    const x=sign.x,y=Math.max(0,sign.y),data=Game.currentLevel.data;
    let groundY=(y+1)*CFG.TILE;
    for(let gy=y+1;gy<data.length;gy++) if(data[gy][x]==='#'||data[gy][x]==='B'){groundY=gy*CFG.TILE;break;}
    return {...sign,worldX:x*CFG.TILE+CFG.TILE/2,groundY};
  });
  Game._completingLevel = false;
  Game.exitAnim = null;
  Game.levelTime = 0;
  Game.fragmentsCollected = 0;
  Game.fragmentsTotal = 0;
  Game.fragments = [];
  Game.keepsakes = [];
  Game.checkpoints = [];
  Game.echoes = [];
  Game.enemyProjectiles = [];
  Game.particles = [];
  Game.floatingTexts = [];
  Game.impactRings = [];
  Game.steamColumns = {};
  Game.valveState = {};
  Game.camera = {x:0,y:0,shake:0};
  Game.rebuildEffect = 0;
  Game.coopWipe = false;   // v9.3: reset del indicador de caída total
  // v12 — Limpiar cola de avisos al cargar nivel (no arrastrar toasts viejos)
  if(typeof clearToasts === 'function') clearToasts();
  initTileState();
  initGuides();   // v5.0: faroles-guía del nivel
  initTrain();    // v5.0: tren independiente en espacio-mundo
  if(typeof initLevelWeather === 'function') initLevelWeather();
  if(typeof Audio !== 'undefined' && typeof Audio.setBiome === 'function') Audio.setBiome(key);
  const data = Game.currentLevel.data;
  for(let y=0;y<data.length;y++){
    for(let x=0;x<data[y].length;x++){
      const t = data[y][x];
      if(t==='F'){
        Game.fragments.push({x:x*CFG.TILE+CFG.TILE/2, y:y*CFG.TILE+CFG.TILE/2, collected:false, bobTime:Math.random()*100});
        Game.fragmentsTotal++;
      } else if(t==='R'){
        const key=`${Game.levelKey}:${x}:${y}`;
        Game.keepsakes.push({key,x:x*CFG.TILE+CFG.TILE/2,y:y*CFG.TILE+CFG.TILE/2,collected:Game.keepsakesFound.includes(key)});
      } else if(t==='C'){
        Game.checkpoints.push({x:x*CFG.TILE+CFG.TILE/2, y:y*CFG.TILE+CFG.TILE/2, activated:false, tx:x, ty:y});
      } else if(t==='E'){
        // v6.0 — cada nivel habita una CRIATURA distinta (LEVEL_ENEMY_VARIANTS).
        // Las terrestres se anclan al suelo real bajo su spawn; las voladoras
        // conservan el balanceo senoidal de la v5.
        // v9.0 — las 7 especies viven en SPECIES (05c_asset_sprites.js);
        // los secretos usan el eco fantasma clásico.
        // v11 — MEZCLA: si el nivel tiene segunda especie (LEVEL_ENEMY_MIX),
        // los índices IMPARES de E usan esa especie (p. ej. el vigía).
        // Los niveles de jefe no se mezclan (posiciones curadas a mano).
        let variant = LEVEL_ENEMY_VARIANTS[Game.levelKey] || 'eco';
        if(typeof LEVEL_ENEMY_MIX !== 'undefined' && LEVEL_ENEMY_MIX[Game.levelKey] && !Game.currentLevel.isBoss){
          if(Game.echoes.length % 2 === 1){
            variant = LEVEL_ENEMY_MIX[Game.levelKey];
          }
        }
        const def = SPECIES[variant] || null;
        const e = {
          x:x*CFG.TILE+CFG.TILE/2, y:y*CFG.TILE+CFG.TILE/2,
          baseX:x*CFG.TILE+CFG.TILE/2, baseY:y*CFG.TILE+CFG.TILE/2,
          range:40, alive:true, phase:Math.random()*Math.PI*2, variant:variant, dir:-1,
          hp: def?.hp || 1, maxHp: def?.hp || 1, role: def?.role || 'patrol',
          aiTimer: 70 + Math.floor(Math.random()*40), telegraph: 0, hurtCd: 0
        };
        if(def){
          e.mode = def.mode;
          e.hitW = def.hitW; e.hitH = def.hitH; e.speedMul = def.speedMul;
          if(def.mode === 'ground'){
            // Buscar soporte real; si el punto original quedó sobre un hueco,
            // desplazarlo al apoyo más cercano en lugar de dejarlo flotando.
            const support=findGroundSupport(data,x,y);
            if(support){
              const gy=support.ty;
              e.x=support.tx*CFG.TILE+CFG.TILE/2;
              // baseY = pies en la superficie; e.y = centro de la caja justa
              e.baseY = gy*CFG.TILE - def.hitH/2 - 1;
              e.y = e.baseY;
            } else {
              continue;                 // no crear criaturas terrestres sin suelo
            }
          }
        }
        Game.echoes.push(e);
      }
    }
  }
  spawnPlayerAtLevelStart(Player, Game.currentLevel);
  if(Game.sessionMode !== 'single'){
    spawnPlayerAtLevelStart(Player2, Game.currentLevel);
  }
  if(Game.currentLevel.isBoss) initBoss();
  // v11 — NPC del hermano (tile 'Q' si existe) + se registra el estado
  if(typeof initBrotherNPC === 'function') initBrotherNPC();
  if(typeof SocialWorld !== 'undefined') SocialWorld.initForLevel(key);
  // v13.28 — Lore Fragments: spawnear fragmentos ambientales para este nivel
  if(typeof spawnLoreFragmentsForLevel === 'function') spawnLoreFragmentsForLevel(Game.levelKey);
  document.getElementById('fragTotal').textContent = Game.fragmentsTotal;
  document.getElementById('fragCount').textContent = '0';
  document.getElementById('levelName').textContent = Game.currentLevel.name;
  document.querySelectorAll('.emotion-slot').forEach(el=>{
    el.classList.toggle('active', el.dataset.em === Player.emotion);
  });
  // v13.15 — Actualizar candados de emociones bloqueadas
  if(typeof updateEmotionLocksUI === 'function') updateEmotionLocksUI();
  if(typeof updateLevelTimerHUD === 'function') updateLevelTimerHUD();
  const _hpResetEl = document.getElementById('hpBar');
  if(_hpResetEl){ _hpResetEl.dataset.renderedKey = ''; delete _hpResetEl.dataset.lastHp; _hpResetEl.classList.remove('hp-hurt'); }
  updateHpBar();
  if(typeof updateHeartStarsHUD === 'function') updateHeartStarsHUD();
  if(typeof updateComboHUD === 'function') updateComboHUD();
  document.getElementById('p2Hud').classList.toggle('show', Game.coopMode);
  // v9.0 — MÚSICA REAL: cada tipo de nivel tiene su pista MP3.
  //   secretos -> 'secreto' · jefes -> 'boss' (final -> 'finalboss') ·
  //   el resto usa la emoción del nivel (ira/calma/miedo/alegria).
  let musicKey = Game.currentLevel.music || Game.currentLevel.emotion;
  if(Game.currentLevel.isSecret) musicKey = 'secreto';
  if(Game.currentLevel.isBoss) musicKey = Game.currentLevel.isFinal ? 'finalboss' : 'boss';
  Audio.startMusic(musicKey);
  if(typeof CinematicDirector !== 'undefined'){
    CinematicDirector.bossOutro = null;
    CinematicDirector.fragmentMicros = [];
    CinematicDirector.regionBanner = null;
    if(!Game.currentLevel.isBoss) CinematicDirector.triggerRegionBanner(key);
  }
  if(Game.currentLevel.intro && Game.currentLevel.intro.length > 0){
    const introLevelKey = key;
    const sceneByLevel = {
      L1:'station', L2:'bus', L3:'archive', L4:'water', L5:'mirror',
      L6:'hospital', L7:'archive', L8:'mirror', L9:'mirror',
      L10:'garden', L11:'garden', L12:'home', L13:'archive',
      L14:'garden', L15:'water', L16:'home', L17:'archive',
      L18:'bus', L19:'home', L20:'hospital', L21:'hospital',
      L22:'archive', L23:'garden', L24:'station',
      S1:'home', S2:'station', S3:'station', S4:'archive',
      S5:'mirror', S6:'mirror'
    };
    const scene = sceneByLevel[key] || 'station';
    showCinematic(Game.currentLevel.intro.map(line=>({...line, scene})), () => {
      // Un callback viejo nunca debe iniciar la intro de un nivel distinto.
      if(Game.levelKey !== introLevelKey) return;
      if(Game.currentLevel.tip) showToast('TIP', Game.currentLevel.tip);
      // v11 — tras la intro del nivel, arranca la intro del jefe (si aplica)
      if(Game.currentLevel.isBoss && typeof startBossIntro === 'function'){
        startBossIntro();
      }
    });
  } else if(Game.currentLevel.tip){
    showToast('TIP', Game.currentLevel.tip);
    if(Game.currentLevel.isBoss && typeof startBossIntro === 'function'){
      startBossIntro();
    }
  }
}

function readTutorialSign(p){
  if(!p.interacting||p.isP2||!Game.tutorialSigns?.length) return false;
  const sign=Game.tutorialSigns.find(item=>Math.abs(p.x+p.w/2-item.worldX)<64&&Math.abs(p.y+p.h-item.groundY)<58);
  if(!sign) return false;
  showToast(sign.title,sign.message);Audio.sfx('signRead');return true;
}

// Corazones pixel-art: la condición se vuelve más frágil al bajar la salud.
function updateHpBar(){
  const hpBar=document.getElementById('hpBar'); if(!hpBar)return;
  const key = Player.hp + '|' + Player.maxHp;
  if(hpBar.dataset.renderedKey === key) return;
  const prevHp = Number(hpBar.dataset.lastHp);
  hpBar.dataset.renderedKey = key;
  hpBar.dataset.lastHp = String(Player.hp);
  hpBar.innerHTML='';
  for(let i=0;i<Player.maxHp;i++){
    const heart=document.createElement('img');
    const wounded=Player.maxHp-Player.hp;
    const isLastWound=i===Math.max(0,Player.hp-1);
    const state=Player.hp===0?(i===0?'critical':'empty'):
      (i>=Player.hp?'empty':(isLastWound&&wounded>=3?'critical':(isLastWound&&wounded>=2?'cracked':(isLastWound&&wounded>=1?'bandaged':'whole'))));
    const filled=state!=='empty';
    heart.className='hp-heart'+(filled?' filled':' empty')+(state==='critical'?' critical':'');
    heart.src='assets/ui/hearts/heart-'+state+'.svg';
    heart.alt=i<Player.hp?'Vida disponible':'Vida perdida';
    heart.draggable=false;
    hpBar.appendChild(heart);
  }
  hpBar.setAttribute('aria-label','Vida '+Player.hp+' de '+Player.maxHp);
  if(!isNaN(prevHp) && Player.hp < prevHp){
    hpBar.classList.remove('hp-hurt');
    void hpBar.offsetWidth;
    hpBar.classList.add('hp-hurt');
  }
}

// ============================================================
// v7.0 — SECUENCIA DE SALIDA POR LA PUERTA (animación al pasar de nivel)
// Fases: walk (auto-caminar a la puerta) → open (hojas corredizas)
//        → absorb (el jugador entra y se encoge) → fade (fundido).
// Al terminar llama a completeLevel(true), que avanza sin cortes secos.
// ============================================================
function startExitSequence(p){
  if(Game.exitAnim) return;
  // localiza la puerta del nivel (todas sus baldosas D) y calcula su centro
  let tx = null, ty0 = 999, ty1 = -1;
  const data = Game.currentLevel.data;
  for(let y=0;y<data.length;y++){
    for(let x=0;x<data[y].length;x++){
      if(data[y][x]==='D'){ tx = x; if(y<ty0) ty0=y; if(y>ty1) ty1=y; }
    }
  }
  if(tx === null){ completeLevel(); return; }   // red de seguridad
  Audio.sfx('doorOpen');
  Game.exitAnim = {
    t:0, phase:'walk', openK:0, k:0,
    doorX: tx*CFG.TILE + CFG.TILE/2,
    doorY: (ty1+1)*CFG.TILE - 10,     // centro del hueco (justo sobre el suelo)
    player: p,
  };
  Game.state = 'exit';
  p.vx = 0; p.dashTimer = 0;
}

// Avanza la animación de salida (llamado desde el bucle cuando state==='exit').
function updateExitAnim(){
  const A = Game.exitAnim; if(!A) return;
  A.t++;
  const p = A.player;
  if(A.phase === 'walk'){
    // camina solo hacia el centro de la puerta (sin input del jugador)
    const tx = A.doorX - p.w/2;
    p.x += (tx - p.x) * 0.12;
    p.vx = (tx - p.x) * 0.5;
    p.state = Math.abs(tx - p.x) > 3 ? 'walk' : 'idle';
    p.animTime++;
    if(p.grounded && Math.abs(p.vx) > 0.4) p.runCycle += Math.abs(p.vx)*0.55;
    if(Math.abs(tx - p.x) < 3){ A.phase = 'open'; A.t = 0; Audio.sfx('steam'); }
  } else if(A.phase === 'open'){
    // las hojas corredizas se abren (openK 0→1) y salen partículas de luz
    A.openK = Math.min(1, A.t / 34);
    p.state = 'victory';   // v9.0: Nara celebra al abrirse la puerta
    if(Game.time % 4 === 0){
      spawnParticle(A.doorX + (Math.random()-0.5)*20, A.doorY, '#ffc890', {spread:1.2, life:26, size:2, gravity:-0.08, upward:0.9});
    }
    if(A.t >= 42){ A.phase = 'absorb'; A.t = 0; Audio.sfx('resonance'); }
  } else if(A.phase === 'absorb'){
    // el jugador se desliza al interior y se encoge hasta desaparecer
    A.k = Math.min(1, A.t / 42);
    p.x += (A.doorX - p.w/2 - p.x) * 0.14;
    p.y += (A.doorY - p.h/2 - p.y) * 0.10;
    p.vx = 0; p.vy = 0;
    if(A.t % 5 === 0){
      spawnParticle(p.x + p.w/2, p.y + p.h/2, '#f4e8d0', {spread:2, life:20, size:2, gravity:-0.05});
    }
    if(A.t >= 44){ A.phase = 'fade'; A.t = 0; }
  } else if(A.phase === 'fade'){
    A.k = Math.min(1, A.t / 26);
    if(A.t >= 28){
      Game.exitAnim = null;
      completeLevel(true);          // silencioso: ya hubo animación
    }
  }
}

// Desvíos opcionales: se ofrecen desde la salida del capítulo que los abre.
// El selector es una decisión de ruta dentro del viaje, no el mapa global.
const SECRET_ROUTE_STOPS = {
  L6:['S1','S3'],
  L9:['S4','S5'],
  L19:['S2'],
};
function refreshSecretRouteUnlocks(){
  const completed=Game.completedLevels;
  const unlock=(key,condition)=>{
    if(condition&&!Game.unlockedLevels.includes(key)) Game.unlockedLevels.push(key);
  };
  unlock('S1',completed.filter(k=>!LEVELS[k]?.isSecret).length>=6);
  unlock('S2',completed.includes('L12'));
  unlock('S3',completed.includes('L6'));
  unlock('S4',completed.includes('L9'));
  unlock('S5',completed.includes('L9'));
  unlock('S6',completed.includes('L12'));
}
function describeRouteDestination(key, secret){
  const level = LEVELS[key];
  if(!level) return { badge: 'DESTINO', convergence: '' };
  if(secret){
    return {
      badge: 'DOCUMENTO OCULTO',
      noteVariant: 'sealed',
      accent: '#c792ea',
      convergence: 'Desvío opcional · al terminar vuelves a esta bifurcación.',
    };
  }
  if(level.isCampaignFinal){
    return {
      badge: '★ CIERRE DE CAMPAÑA',
      noteVariant: 'sealed',
      accent: '#f4d37c',
      convergence: 'Camino directo al encuentro final de la historia.',
    };
  }
  // Calcular hacia dónde converge recorriendo salidas únicas del grafo real
  let cursor = key, steps = 0;
  const visited = new Set([key]);
  while(steps < 8){
    const nxt = typeof journeyTargets === 'function' ? journeyTargets(cursor) : [];
    if(nxt.length !== 1) break;
    const nextK = nxt[0];
    if(visited.has(nextK)) break;
    visited.add(nextK);
    cursor = nextK;
    steps++;
    if(LEVELS[cursor] && !LEVELS[cursor].isRoute && cursor !== key && (cursor === 'L7' || cursor === 'L10' || cursor === 'L11' || cursor === 'L12' || cursor === 'L24')){
      break;
    }
  }
  const convTarget = (cursor !== key && LEVELS[cursor]) ? LEVELS[cursor].name + ' (' + cursor + ')' : '';
  if(key === 'L19'){
    return {
      badge: 'RUTA EXTENDIDA (L19–L24)',
      noteVariant: 'folded',
      accent: '#6fb3a9',
      convergence: 'Recorrido narrativo largo sobre la espera · converge en La Voz Original (L12).',
    };
  }
  if(level.isRoute){
    return {
      badge: 'RUTA ALTERNA',
      noteVariant: 'folded',
      accent: '#6fb3a9',
      convergence: convTarget ? 'Desvío opcional · converge en ' + convTarget + '.' : 'Desvío opcional de la campaña.',
    };
  }
  return {
    badge: 'RUTA PRINCIPAL',
    noteVariant: 'common',
    accent: '#dfbf7b',
    convergence: convTarget ? 'Continúa hacia ' + convTarget + '.' : 'Siguiente parada del recorrido principal.',
  };
}

function openTravelRoute(fromKey,mainNexts){
  const nexts=[...new Set((mainNexts||[]).filter(k=>LEVELS[k]))];
  const secretStops=SECRET_ROUTE_STOPS[fromKey]||[];
  const secrets=secretStops.filter(k=>LEVELS[k]&&Game.unlockedLevels.includes(k)&&!Game.completedLevels.includes(k));
  const choices=[...nexts.map(key=>({key,secret:false})),...secrets.map(key=>({key,secret:true}))];
  Game._completingLevel=false;
  if(choices.length===0){
    Game.state='menu';
    hideAllOverlays();
    const hud=document.getElementById('hud');if(hud)hud.style.display='none';
    showLevelSelect();
    return;
  }
  if(choices.length===1&&!choices[0].secret){
    startLevel(choices[0].key);
    return;
  }
  hideAllOverlays();
  Game.state='paused';
  let panel=document.getElementById('routeChoice');
  if(!panel){
    panel=document.createElement('div');panel.id='routeChoice';panel.className='overlay route-choice-overlay';
    panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
    document.getElementById('gameContainer').appendChild(panel);
  }
  const fromLevel = LEVELS[fromKey];
  panel.innerHTML='';
  const kicker=document.createElement('p');kicker.className='route-choice-kicker';
  kicker.textContent='BIFURCACIÓN DESDE ' + (fromLevel ? fromLevel.name.toUpperCase() + ' (' + fromKey + ')' : fromKey);
  panel.appendChild(kicker);
  const title=document.createElement('h1');title.textContent='¿QUÉ ANDÉN TOMAMOS?';panel.appendChild(title);
  const note=document.createElement('p');note.className='route-choice-note';
  note.textContent='Elige tu siguiente tramo (' + choices.length + ' destinos abiertos). Las rutas alternas convergen después en la campaña.';
  panel.appendChild(note);
  const list=document.createElement('div');list.className='route-choice-list';panel.appendChild(list);
  const cardButtons = [];
  choices.forEach(({key,secret})=>{
    const level=LEVELS[key],button=document.createElement('button');
    const info = describeRouteDestination(key, secret);
    const done = Game.completedLevels.includes(key);
    button.type='button';
    button.className='route-choice-card'+(secret?' secret':(level.isRoute?' route':' main'))+(done?' completed':'');
    button.dataset.levelKey = key;
    const noteIconHtml = (typeof PixelArtPack !== 'undefined')
      ? '<img class="map-note-sprite" src="' + PixelArtPack.noteDataURL(info.noteVariant || 'common', info.accent || '#dfbf7b', !done) + '" alt="" draggable="false">'
      : '';
    button.innerHTML=
      '<span class="route-choice-mark" aria-hidden="true">' + noteIconHtml + '</span>' +
      '<span class="route-choice-copy">' +
        '<span class="route-choice-badge"></span>' +
        '<strong></strong>' +
        '<small class="route-choice-sub"></small>' +
        '<span class="route-choice-conv"></span>' +
      '</span>' +
      '<span class="route-choice-arrow" aria-hidden="true">›</span>';
    button.querySelector('.route-choice-badge').textContent = info.badge + (done ? ' · ✓' : '');
    button.querySelector('strong').textContent = key + ' · ' + level.name;
    button.querySelector('.route-choice-sub').textContent = level.subtitle || 'Siguiente parada';
    button.querySelector('.route-choice-conv').textContent = info.convergence;
    button.setAttribute('aria-label', info.badge + ': ' + level.name + '. ' + info.convergence);
    button.addEventListener('click',()=>{
      if(!Game.unlockedLevels.includes(key)) return;
      if(secret){Game.secretReturnLevel=fromKey;Game.secretReturnOptions=nexts.slice();}
      else{Game.secretReturnLevel=null;Game.secretReturnOptions=null;}
      hideAllOverlays();startLevel(key);
    });
    list.appendChild(button);
    cardButtons.push(button);
  });
  const mapButton=document.createElement('button');mapButton.type='button';mapButton.className='btn secondary route-choice-map';mapButton.textContent='VER MAPA DE CAMPAÑA [ESC]';
  const backToMap = ()=>{Game.state='menu';hideAllOverlays();const hud=document.getElementById('hud');if(hud)hud.style.display='none';showLevelSelect();};
  mapButton.addEventListener('click', backToMap);
  panel.appendChild(mapButton);
  const kbHint=document.createElement('p');kbHint.className='route-choice-hint';
  kbHint.textContent='Flechas: elegir camino · ENTER: confirmar · ESC: abrir mapa completo';
  panel.appendChild(kbHint);

  if(!panel.dataset.rcKeyBound){
    panel.addEventListener('keydown', ev => {
      if(!panel.classList.contains('show')) return;
      if(ev.key === 'Escape'){ ev.preventDefault(); backToMap(); return; }
      const cards = [...panel.querySelectorAll('.route-choice-card, .route-choice-map')];
      if(!cards.length) return;
      const idx = cards.indexOf(document.activeElement);
      if(ev.key === 'ArrowRight' || ev.key === 'ArrowDown'){
        ev.preventDefault();
        cards[(idx + 1 + cards.length) % cards.length].focus();
      } else if(ev.key === 'ArrowLeft' || ev.key === 'ArrowUp'){
        ev.preventDefault();
        cards[(idx - 1 + cards.length) % cards.length].focus();
      }
    });
    panel.dataset.rcKeyBound = 'true';
  }
  panel.classList.add('show');
  if(cardButtons[0]) requestAnimationFrame(() => cardButtons[0].focus({ preventScroll: true }));
}

// Al llegar a la puerta con todos los fragmentos: desbloquea el siguiente nivel
// (v7.0: respeta rutas ramificadas con el campo `next`), suma puntos, chequea
// logros y avanza o muestra la cinemática final. silent=true salta el toast
// largo porque la puerta ya se animó.
// v12.2 — La progresión solo consulta `next` y LEVEL_NEXT. No se infiere
// una ruta por el orden de las propiedades de LEVELS.
function completeLevel(silent){
  // La secuencia de salida puede recibir más de una señal de finalización
  // durante el mismo frame; ignorar las siguientes evita repetir recompensas
  // y transiciones de pantalla.
  if(Game._completingLevel) return;
  Game._completingLevel = true;
  Audio.sfx('doorOpen');
  // v12 — Grafo explícito: si un nivel no tiene `next`, usar LEVEL_NEXT
  // (tabla de fallback centralizada) en vez del orden de Object.keys.
  // Esto evita que un nivel se quede sin destino si se reordena el
  // objeto LEVELS al añadir nuevos mapas.
  const cur = Game.currentLevel;
  let nexts;
  if(Array.isArray(cur.next)) nexts = cur.next;
  else if(cur.next) nexts = [cur.next];
  else if(typeof LEVEL_NEXT !== 'undefined' &&
          Object.prototype.hasOwnProperty.call(LEVEL_NEXT, Game.levelKey)){
    // v12 — fallback explícito (tabla centralizada en 05_levels.js)
    const configuredNext = LEVEL_NEXT[Game.levelKey];
    nexts = configuredNext == null ? [] :
      (Array.isArray(configuredNext) ? configuredNext : [configuredNext]);
  } else {
    // Sin destino configurado, terminar aquí. El orden de declaración de
    // LEVELS no es una ruta narrativa y nunca debe desbloquear otro mapa.
    console.warn('Nivel sin destino configurado:', Game.levelKey);
    nexts = [];
  }
  nexts = [...new Set(nexts.filter(nk => nk && LEVELS[nk]))];
  for(const nk of nexts){
    if(nk && LEVELS[nk] && !Game.unlockedLevels.includes(nk)){
      Game.unlockedLevels.push(nk);
      if(!silent && nexts.length > 1) showToast('NUEVA RUTA', 'Se desbloqueó: ' + LEVELS[nk].name, true);
    }
  }
  const prevMaxChapter = typeof getMaxChapterReached === 'function' ? getMaxChapterReached() : 1;
  if(!Game.completedLevels.includes(Game.levelKey)){
    Game.completedLevels.push(Game.levelKey);
    Game.stats.levelsCompleted++;
    Game.memoryPoints += 30;
    if(typeof updateHeartStarsHUD === 'function') updateHeartStarsHUD(true);
    // v13.15 / P04 — Verificar desbloqueo de emoción comparando contra el capítulo previo real
    if(typeof checkEmotionUnlockOnLevelComplete === 'function'){
      checkEmotionUnlockOnLevelComplete(Game.levelKey, prevMaxChapter);
    }
  }
  refreshSecretRouteUnlocks();
  // Check no-death achievement
  if(Player.levelDeaths === 0 && !Game.currentLevel.isBoss) unlockAchievement('no_death');
  if(Game.fragmentsCollected === Game.fragmentsTotal && Game.fragmentsTotal > 0){
    unlockAchievement('all_fragments');
    if(!Game.unlockedMemories[Game.levelKey]){
      Game.memoryPoints += 15;
      if(typeof updateHeartStarsHUD === 'function') updateHeartStarsHUD(true);
    }
  }
  const levelKeys = Object.keys(LEVELS);
  if(levelKeys.filter(k => !LEVELS[k].isSecret).every(k => Game.completedLevels.includes(k))) unlockAchievement('all_levels');
  // v7.0 — rutas alternativas y secretos completos
  if(Game.completedLevels.includes('L13') || Game.completedLevels.includes('L14')) unlockAchievement('rutas');
  if(Game.completedLevels.includes('L13') && Game.completedLevels.includes('L14')) unlockAchievement('todas_rutas');
  // La campaña incluye seis niveles secretos.
  if(['S1','S2','S3','S4','S5','S6'].every(k => Game.completedLevels.includes(k))) unlockAchievement('secretista');
  // Speedrun & best time per level
  const levelTime = Math.round(Math.max(0, Game.levelTime || 0) * 100) / 100;
  if(levelTime > 0 && Game.levelKey){
    if(!Game.bestTimes) Game.bestTimes = {};
    const prevBest = Game.bestTimes[Game.levelKey];
    if(typeof prevBest !== 'number' || levelTime < prevBest){
      Game.bestTimes[Game.levelKey] = levelTime;
    }
  }
  const elapsed = (Date.now() - Game.stats.startTime) / 1000;
  if(((levelTime > 0 && levelTime < 90) || elapsed < 90) && !Game.currentLevel.isBoss) unlockAchievement('speedrun');
  // Secret levels
  if(Game.currentLevel.isSecret) unlockAchievement('explorer');
  // Perfectionist
  if(Object.values(Game.upgrades).every((v,i) => v >= Object.values(UPGRADES)[i].maxLevel)) unlockAchievement('perfectionist');
  saveGame();
  if(Game.currentLevel.isCampaignFinal){
    showFinalCinematic();
    return;
  }
  // v13.15 — RED DE SEGURIDAD ANTI-FREEZE.
  //   Cualquier camino de cierre (cinemática de recuerdo o toast) ahora
  //   tiene un temporizador de seguridad que SIEMPRE devuelve al menú de
  //   selección de niveles, aunque la cinemática o el toast no disparen
  //   su callback. Antes, si showMemoryCinematic no encontraba datos o
  //   el callback se perdía, el juego se quedaba en la nada.
  const allFrags = (Game.fragmentsTotal > 0) &&
                   (Game.fragmentsCollected >= Game.fragmentsTotal);

  // Tras el recuerdo se sigue por el grafo de campaña. Solo las bifurcaciones
  // abren una elección breve de ruta; el mapa completo queda opcional.
  let _done = false;
  const continueJourney = () => {
    if(_done) return;
    _done = true;
    // Cancelar timer de seguridad si aún está pendiente
    if(_safetyTimer){ clearTimeout(_safetyTimer); _safetyTimer = null; }
    const p2h=document.getElementById('p2Hud');if(p2h)p2h.classList.remove('show');
    let destinations=nexts;
    if(Game.currentLevel.isSecret&&Array.isArray(Game.secretReturnOptions)&&Game.secretReturnOptions.length){
      destinations=Game.secretReturnOptions.slice();
      Game.secretReturnOptions=null;Game.secretReturnLevel=null;
    }else if(Game.currentLevel.isSecret&&Game.secretReturnLevel&&LEVELS[Game.secretReturnLevel]){
      destinations=[Game.secretReturnLevel];Game.secretReturnLevel=null;
    }
    const proceed = () => openTravelRoute(Game.levelKey, destinations);
    if(typeof maybeRunHospitalInterludeAndDecision === 'function'){
      maybeRunHospitalInterludeAndDecision(Game.levelKey, proceed);
    } else {
      proceed();
    }
  };

  // La seguridad debe respetar la duración legítima del recuerdo. Las escenas
  // de 700–850 frames duran más de 11 s; un límite fijo de 6 s cerraba la
  // selección antes de que el recuerdo terminara y dejaba la escena activa.
  const memoryDuration=MEMORIES_BY_LEVEL[Game.levelKey]?.duration||0;
  const safetyMs=memoryDuration>0&&memoryDuration<=1800
    ? Math.ceil(memoryDuration/60*1000)+2500
    : (memoryDuration>1800?12000:6000);
  let _safetyTimer = setTimeout(() => {
    console.warn('[v13.15] Red de seguridad: forzando regreso al menú tras completeLevel.');
    if(typeof isMemoryCinematicActive==='function'&&isMemoryCinematicActive())skipMemoryCinematic();
    continueJourney();
  }, safetyMs);

  if(MEMORIES_BY_LEVEL[Game.levelKey]){
    if(!silent){
      showToast('NIVEL COMPLETADO', 'Un recuerdo te espera...', true);
      scheduleScreen(() => {
        showMemoryCinematic(Game.levelKey, continueJourney, allFrags);
      }, 1500);
    } else {
      showMemoryCinematic(Game.levelKey, continueJourney, allFrags);
    }
  } else {
    if(silent){
      continueJourney();
    } else {
      showToast('NIVEL COMPLETADO', 'Avanzando al siguiente destino...', true);
      scheduleScreen(continueJourney, 2000);
    }
  }
}

// Pantalla de derrota con estadísticas del intento (fragmentos y muertes).
function showGameOver(){
  if(Game.state === 'gameOver') return;
  Game.state = 'gameOver';
  if(typeof updateComboHUD === 'function') updateComboHUD();
  Audio.stopMusic();
  document.getElementById('deathStats').textContent = 'Fragmentos: ' + Game.fragmentsCollected + '/' + Game.fragmentsTotal + ' · Muertes: ' + (Player.levelDeaths||0);
  document.getElementById('gameOverScreen').classList.add('show');
}
