/* ============================================================
   EMO-SHIFT TRAVEL v5.0 — MÓDULO 20: UI / MENÚ MANAGEMENT
   Módulo separado desde index3.html (código original intacto)
   ============================================================ */
"use strict";
// ============================================================
// MÓDULO 20: UI / MENÚ MANAGEMENT
// ============================================================
function hideAllOverlays(){
  // v9.2: cancelar transiciones pendientes antes de ocultar overlays.
  // Evita que un setTimeout programado abra otra pantalla después
  // de que el usuario ya haya decidido ir a otra.
  if(typeof cancelPendingScreenTimers === 'function') cancelPendingScreenTimers();
  if(typeof stopCreditsRoll==='function') stopCreditsRoll();
  document.querySelectorAll('.overlay').forEach(o => o.classList.remove('show'));
}

let _creditsTimer=null,_creditsLastTime=0,_creditsPauseUntil=0,_creditsSpeed=1,_creditsPaused=false,_creditsBgRaf=null;
let _journeyResizeObserver=null;
function stopCreditsRoll(){
  if(_creditsTimer){clearInterval(_creditsTimer);_creditsTimer=null;}
  if(_creditsBgRaf){cancelAnimationFrame(_creditsBgRaf);_creditsBgRaf=null;}
}
function drawCreditsBackdrop(nowSec){
  const cv=document.getElementById('creditsBgCanvas');
  if(!cv)return;
  const ctx=cv.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  const W=cv.width,H=cv.height;
  ctx.fillStyle='#0d1418';ctx.fillRect(0,0,W,H);
  // Bandas nocturnas de cielo mineral
  ctx.fillStyle='#131e24';ctx.fillRect(0,H*0.25,W,H*0.35);
  ctx.fillStyle='#19262b';ctx.fillRect(0,H*0.60,W,H*0.40);
  // Estrellas con titileo suave
  for(let i=0;i<54;i++){
    const a=0.22+0.45*(0.5+0.5*Math.sin(nowSec*1.4+i*1.9));
    ctx.fillStyle=i%4===0?`rgba(210,189,132,${a.toFixed(2)})`:`rgba(220,214,196,${(a*0.75).toFixed(2)})`;
    ctx.fillRect((i*137)%W,(i*59)%Math.floor(H*0.62),i%6===0?2:1,i%6===0?2:1);
  }
  // Viaducto y tren silencioso de fin de viaje
  const vy=Math.floor(H*0.78);
  ctx.fillStyle='#10181c';ctx.fillRect(0,vy,W,6);
  for(let x=24;x<W;x+=96)ctx.fillRect(x,vy+6,14,H-vy);
  const tx=((nowSec*28)%(W+320))-320;
  ctx.fillStyle='#243136';ctx.fillRect(tx,vy-20,220,18);
  ctx.fillStyle='#68746b';ctx.fillRect(tx,vy-22,220,2);
  for(let c=0;c<5;c++){
    ctx.fillStyle='#b89e61';ctx.fillRect(tx+14+c*40,vy-16,22,8);
    ctx.fillStyle='#182226';ctx.fillRect(tx+16+c*40,vy-14,18,4);
  }
}
function showCreditsScreen(){
  hideAllOverlays();
  const screen=document.getElementById('creditsScreen'),roll=document.getElementById('creditsRoll');
  if(!screen||!roll)return;
  screen.classList.add('show');roll.scrollTop=0;roll.focus({preventScroll:true});
  _creditsSpeed=1;_creditsPaused=false;
  _creditsPauseUntil=performance.now()+1100;_creditsLastTime=performance.now();stopCreditsRoll();
  const pauseBtn=document.getElementById('btnCreditsPause');
  const speedBtn=document.getElementById('btnCreditsSpeed');
  const syncBtns=()=>{
    if(pauseBtn) pauseBtn.textContent=_creditsPaused?'REANUDAR':'PAUSAR';
    if(speedBtn) speedBtn.textContent=_creditsSpeed+'×';
  };
  syncBtns();
  if(pauseBtn && !pauseBtn.dataset.bound){
    pauseBtn.addEventListener('click',()=>{_creditsPaused=!_creditsPaused;syncBtns();});
    pauseBtn.dataset.bound='true';
  }
  if(speedBtn && !speedBtn.dataset.bound){
    speedBtn.addEventListener('click',()=>{_creditsSpeed=_creditsSpeed===1?2:1;syncBtns();});
    speedBtn.dataset.bound='true';
  }
  const pause=()=>{_creditsPauseUntil=performance.now()+2600;};
  if(!roll.dataset.controlsBound){
    roll.addEventListener('wheel',pause,{passive:true});roll.addEventListener('touchstart',pause,{passive:true});
    roll.addEventListener('pointerdown',pause);roll.addEventListener('keydown',pause);roll.dataset.controlsBound='true';
  }
  _creditsTimer=setInterval(()=>{
    const now=performance.now(),dt=Math.min(80,now-_creditsLastTime);_creditsLastTime=now;
    if(!screen.classList.contains('show')){stopCreditsRoll();return;}
    if(_creditsPaused||now<_creditsPauseUntil)return;
    const max=roll.scrollHeight-roll.clientHeight;
    if(roll.scrollTop<max)roll.scrollTop=Math.min(max,roll.scrollTop+dt*0.022*_creditsSpeed);
  },32);
  const animBg=(now)=>{
    if(!screen.classList.contains('show')){_creditsBgRaf=null;return;}
    drawCreditsBackdrop(now*0.001);
    _creditsBgRaf=requestAnimationFrame(animBg);
  };
  _creditsBgRaf=requestAnimationFrame(animBg);
}

// Muestra el menú principal y oculta el resto de pantallas.
// v9.0: el menú tiene su PROPIA MÚSICA (menu.mp3) con crossfade.
function showMainMenu(){
  if(typeof OnlineCoop !== 'undefined' && OnlineCoop.socket) OnlineCoop.disconnect(false);
  // Volver al menú cierra la sesión local: JUGAR siempre inicia solo P1.
  setSessionMode('single');
  Game.state = 'menu';
  hideAllOverlays();
  document.getElementById('hud').style.display = 'none';
  document.getElementById('p2Hud').classList.remove('show');
  if(typeof updateComboHUD === 'function') updateComboHUD();
  document.getElementById('mainMenu').classList.add('show');
  Audio.startMusic('menu');
}

// Pantalla de elección de dificultad (FÁCIL/NORMAL/DIFÍCIL) tras la intro.
function showDifficultySelect(){
  hideAllOverlays();
  document.getElementById('difficultySelect').classList.add('show');
}

// Cuadrícula de niveles: desbloqueados, completados y secretos.
// v9.0 — agrupada por MUNDOS con cabeceras, y 4 secretos con sus
// condiciones de desbloqueo propias.
// v9.3 FIX (auditoría):
//   • El overlay arranca ARRIBA (justify-content: flex-start) en
//     vez de centrado — así los niveles 1, 2 y 3 no quedan
//     recortados al abrir la pantalla.
//   • Reset explícito del scrollTop al mostrar (y tras un frame
//     de layout) para que al reabrir no se quede en una posición
//     antigua.
//   • Numeración por CLAVE real (L1, L15...) en vez del índice
//     del objeto. Antes, como L15 estaba declarado antes que L7,
//     las tarjetas mostraban números desordenados.
//   • Agrupación por isRoute (campo explícito) en vez de por
//     `next` (que también lo tienen los jefes que desbloquean
//     bifurcaciones, lo que los clasificaba erróneamente como
//     "rutas alternativas").
function journeyTargets(key){
  const level=LEVELS[key];
  if(!level)return [];
  const value=Object.prototype.hasOwnProperty.call(level,'next')?level.next:LEVEL_NEXT[key];
  return (Array.isArray(value)?value:(value?[value]:[])).filter(target=>LEVELS[target]&&!LEVELS[target].isSecret);
}

// Orden topológico de campaña y capa visual; un atajo del grafo puede
// saltar varias filas, pero nunca obliga a dibujar nodos en orden falso.
function getJourneyRanks(keys){
  const main=keys.filter(key=>!LEVELS[key]?.isSecret),position=new Map(main.map((key,index)=>[key,index]));
  const indegree=new Map(main.map(key=>[key,0]));
  for(const key of main)for(const target of journeyTargets(key))if(indegree.has(target))indegree.set(target,indegree.get(target)+1);
  const queue=main.filter(key=>indegree.get(key)===0).sort((a,b)=>position.get(a)-position.get(b)),order=[];
  while(queue.length){
    const key=queue.shift();order.push(key);
    for(const target of journeyTargets(key)){
      if(!indegree.has(target))continue;
      indegree.set(target,indegree.get(target)-1);
      if(indegree.get(target)===0){queue.push(target);queue.sort((a,b)=>position.get(a)-position.get(b));}
    }
  }
  const rank=new Map(main.map(key=>[key,0]));
  for(const key of order)for(const target of journeyTargets(key))if(rank.has(target))rank.set(target,Math.max(rank.get(target),rank.get(key)+1));
  return rank;
}

function showLevelSelect(){
  hideAllOverlays();
  Audio.startMusic('menu');
  const screen = document.getElementById('levelSelect');
  const grid = document.getElementById('levelGrid');
  grid.innerHTML = '';
  const keys = (typeof LEVEL_SELECT_ORDER !== 'undefined' ? LEVEL_SELECT_ORDER : Object.keys(LEVELS))
    .filter((k, i, list) => LEVELS[k] && list.indexOf(k) === i);
  // ---- desbloqueo de NIVELES SECRETOS ----
  const totalMainFrags = Game.completedLevels.filter(k => !LEVELS[k].isSecret).length;
  if(totalMainFrags >= 6 && !Game.unlockedLevels.includes('S1')){
    Game.unlockedLevels.push('S1');
    showToast('NIVEL SECRETO', 'Habitación 0 desbloqueada', true);
  }
  if(Game.completedLevels.includes('L12') && !Game.unlockedLevels.includes('S2')){
    Game.unlockedLevels.push('S2');
    showToast('NIVEL SECRETO', 'Vacío Eterno desbloqueado', true);
  }
  if(Game.completedLevels.includes('L6') && !Game.unlockedLevels.includes('S3')){
    Game.unlockedLevels.push('S3');
    showToast('NIVEL SECRETO', 'Andén Negativo desbloqueado', true);
  }
  if(Game.completedLevels.includes('L9') && !Game.unlockedLevels.includes('S4')){
    Game.unlockedLevels.push('S4');
    showToast('NIVEL SECRETO', 'La Última Cinta desbloqueada', true);
  }
  if(Game.completedLevels.includes('L9') && !Game.unlockedLevels.includes('S5')){
    Game.unlockedLevels.push('S5');
    showToast('NIVEL SECRETO', 'Raíces del Prisma desbloqueado', true);
  }
  if(Game.completedLevels.includes('L12') && !Game.unlockedLevels.includes('S6')){
    Game.unlockedLevels.push('S6');
    showToast('NIVEL SECRETO', 'Hoyo Negro desbloqueado', true);
  }
  // Mapa de aventura: cada bioma ocupa su tramo del recorrido y sus
  // niveles serpentean en tres columnas. Las coordenadas siguen la
  // progresión real del grafo; las ramas secretas nacen junto a su ancla.
  const worldNames={1:'ANDÉN Y VÍAS OLVIDADAS',2:'AGUAS Y REFLEJOS',3:'VOCES Y MEMORIA',4:'AIRE Y DECISIONES',5:'RAÍCES DEL PRISMA'};
  const secretAnchors={S1:'L6',S2:'L12',S3:'L6',S4:'L9',S5:'L9',S6:'L12'};
  const worldNamesShort={1:'ANDÉN',2:'AGUAS',3:'ECOS',4:'CIELO',5:'RAÍCES'};
  const map=document.createElement('div');map.className='world-map';map.setAttribute('role','region');map.setAttribute('aria-label','Mapa de la aventura');
  const mapNote=document.createElement('p');mapNote.className='world-map-note';
  mapNote.textContent='Sigue las vías entre recuerdos. Las rutas y los encuentros se abren al avanzar.';
  map.appendChild(mapNote);
  const legend=document.createElement('div');legend.className='world-map-legend';legend.setAttribute('aria-label','Leyenda del mapa');
  [['available','Disponible'],['completed','Recuerdo vivido'],['branch','Ruta oculta']].forEach(([kind,label])=>{
    const item=document.createElement('span');item.className='world-map-legend-item '+kind;
    const mark=document.createElement('i');mark.setAttribute('aria-hidden','true');
    const text=document.createElement('span');text.textContent=label;item.append(mark,text);legend.appendChild(item);
  });
  map.appendChild(legend);
  const mapControls=document.createElement('p');mapControls.className='world-map-controls';
  mapControls.textContent='Flechas: recorrer · ENTER: entrar · TAB: saltar entre destinos';map.appendChild(mapControls);
  const board=document.createElement('div');board.className='world-map-board';board.setAttribute('role','group');board.setAttribute('aria-label','Ruta ramificada por biomas');
  const rankMap=getJourneyRanks(keys),orderIndex=new Map(keys.map((key,index)=>[key,index]));
  const mainKeys=keys.filter(key=>!LEVELS[key].isSecret);
  const visibleSecrets=keys.filter(key=>LEVELS[key].isSecret&&Game.unlockedLevels.includes(key));
  const worlds=[...new Set(mainKeys.map(key=>LEVELS[key].world))].sort((a,b)=>a-b);
  const pointByKey=new Map();
  const xColumns=[18,50,82];
  const makeCard=(k,point)=>{
    const lvl=LEVELS[k],unlocked=Game.unlockedLevels.includes(k),completed=Game.completedLevels.includes(k);
    const card=document.createElement('button');card.type='button';card.className='lvl-card world-map-node';card.dataset.levelKey=k;
    const anchor=secretAnchors[k];if(anchor)card.dataset.mapAnchor=anchor;
    if(lvl.isBoss)card.classList.add('boss');if(lvl.isSecret)card.classList.add('secret');if(lvl.isRoute)card.classList.add('route');
    if(!unlocked)card.classList.add('locked');if(completed)card.classList.add('completed');
    if(unlocked&&!completed&&!board.querySelector('.lvl-card.current'))card.classList.add('current');
    card.dataset.biome=String(point.world);card.dataset.mapX=String(point.x);card.dataset.mapY=String(point.y);
    card.style.setProperty('--map-x',point.x+'%');card.style.setProperty('--map-y',point.y+'px');
    card.style.setProperty('--map-row',String(point.row||0));card.style.setProperty('--map-lane',String(point.column||0));
    const mark=completed?'✓':(lvl.isBoss?'✦':(lvl.isSecret?'◇':'◆'));
    const name=document.createElement('span');name.className='lvl-copy world-map-node-copy';
    const label=lvl.isSecret?'RECUERDO OCULTO':(lvl.isBoss?'ENCUENTRO · ':'')+'CAPÍTULO '+lvl.world+' · '+(worldNamesShort[lvl.world]||'ESTACIÓN');
    const bestSec = Game.bestTimes && Game.bestTimes[k];
    const hasKeepsake = lvl.keepsakeName && Game.keepsakesFound && Game.keepsakesFound.some(x=>x.startsWith(k+':'));
    const metaParts = [];
    if(lvl.subtitle) metaParts.push(lvl.subtitle);
    if(typeof bestSec === 'number' && bestSec > 0 && typeof formatLevelTime === 'function') metaParts.push(formatLevelTime(bestSec));
    if(lvl.keepsakeName) metaParts.push(hasKeepsake ? '◆ Reliquia' : '◇ Reliquia');
    const subText = metaParts.join(' · ');
    name.innerHTML='<span class="lvl-num"></span><span class="lvl-name"></span>'+(subText?'<span class="lvl-sub"></span>':'')+(lvl.isRoute?'<span class="lvl-chip">RUTA ALTERNA</span>':'');
    name.querySelector('.lvl-num').textContent=label;name.querySelector('.lvl-name').textContent=lvl.name;
    if(subText)name.querySelector('.lvl-sub').textContent=subText;
    const icon=document.createElement('span');icon.className='lvl-mark';icon.textContent=unlocked?mark:'· · ·';
    card.append(icon,name);card.setAttribute('aria-label',(unlocked?'Abrir ':'Nivel bloqueado: ')+lvl.name+(completed?', completado':''));
    // Los destinos cerrados siguen siendo enfocables para leer su nombre y
    // recorrer el mapa con flechas; el guard del click impide abrirlos.
    card.disabled=false;card.setAttribute('aria-disabled',String(!unlocked));
    card.addEventListener('click',()=>{if(!Game.unlockedLevels.includes(k))return;Audio.init();Audio.resume();Audio.sfx('menuSelect');startLevel(k);});
    card.addEventListener('focus',()=>card.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'}));
    pointByKey.set(k,{...point,card});return card;
  };
  let boardHeight=28;
  worlds.forEach((world,worldIndex)=>{
    const biomeKeys=mainKeys.filter(key=>LEVELS[key].world===world).sort((a,b)=>(rankMap.get(a)-rankMap.get(b))||(orderIndex.get(a)-orderIndex.get(b)));
    const doneBiome=biomeKeys.filter(key=>Game.completedLevels.includes(key)).length;
    const rows=Math.ceil(biomeKeys.length/3),top=boardHeight,regionHeight=Math.max(300,rows*180+108);
    const biome=document.createElement('section');biome.className='world-map-biome biome-'+world;biome.dataset.world=String(world);biome.style.top=top+'px';biome.style.height=regionHeight+'px';
    biome.setAttribute('aria-label','Bioma '+world+': '+(worldNames[world]||'Estación'));
    const title=document.createElement('h3');title.className='world-map-biome-label';title.textContent='ZONA '+String(world).padStart(2,'0')+' · '+(worldNames[world]||'ESTACIÓN')+' · '+doneBiome+'/'+biomeKeys.length;biome.appendChild(title);board.appendChild(biome);
    biomeKeys.forEach((key,index)=>{
      const row=Math.floor(index/3),rawColumn=index%3,column=row%2===0?rawColumn:2-rawColumn;
      const point={world,x:xColumns[column],y:top+102+row*180,row,column};
      board.appendChild(makeCard(key,point));
    });
    const branchKeys=visibleSecrets.filter(key=>{
      const anchor=secretAnchors[key];return anchor&&LEVELS[anchor]?.world===world;
    });
    branchKeys.forEach((key,index)=>{
      const anchorPoint=pointByKey.get(secretAnchors[key]);
      if(!anchorPoint)return;
      const x=anchorPoint.x<=50?anchorPoint.x+18:anchorPoint.x-18;
      const y=anchorPoint.y+66+(index*58);
      board.appendChild(makeCard(key,{world,x,y,row:anchorPoint.row,column:anchorPoint.column,branch:true}));
    });
    boardHeight+=regionHeight+42;
  });
  board.style.height=boardHeight+'px';board.style.setProperty('--world-map-height',boardHeight+'px');
  // Realiza navegación por proximidad además de Tab/Shift+Tab y toque.
  board.addEventListener('keydown',event=>{
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
    if(!delta)return;
    const current=document.activeElement.closest?.('.world-map-node');if(!current)return;
    const x=Number(current.dataset.mapX),y=Number(current.dataset.mapY);
    let best=null,bestScore=Infinity;
    board.querySelectorAll('.world-map-node').forEach(candidate=>{
      if(candidate===current)return;
      const dx=Number(candidate.dataset.mapX)-x,dy=(Number(candidate.dataset.mapY)-y)/180;
      const forward=dx*delta[0]+dy*delta[1];if(forward<=0.01)return;
      const side=Math.abs(dx*delta[1]-dy*delta[0]);
      const score=forward+side*1.8+(candidate.classList.contains('secret')?2:0);
      if(score<bestScore){best=candidate;bestScore=score;}
    });
    if(best){event.preventDefault();best.focus();}
  });
  grid.replaceWith(map);map.id='levelGrid';map.appendChild(board);
  screen.classList.add('show');
  screen.scrollTop=0;
  if(_journeyResizeObserver){_journeyResizeObserver.disconnect();_journeyResizeObserver=null;}
  const refreshJourney=()=>drawJourneyLinks(board);
  const mapViewport=board.parentElement;
  if(mapViewport)mapViewport.onscroll=refreshJourney;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    refreshJourney();
    const current=board.querySelector('.lvl-card.current')||board.querySelector('.lvl-card.completed:last-of-type')||board.querySelector('.lvl-card');
    // El nodo inicial ya está al comienzo del recorrido; no desplazar el
    // contenedor al enfocarlo para conservar título, leyenda e instrucciones.
    if(current)current.focus({preventScroll:true});
    if('ResizeObserver' in window){_journeyResizeObserver=new ResizeObserver(refreshJourney);_journeyResizeObserver.observe(board);}
  }));
}

// Representa las salidas reales declaradas por cada nivel. Las rutas
// alternativas y sus convergencias ya no dependen de una línea decorativa.
function drawJourneyLinks(map){
  if(!map?.isConnected)return;
  map.querySelector('.journey-links, .world-map-links')?.remove();
  const mapRect=map.getBoundingClientRect();
  const width=Math.max(map.scrollWidth,mapRect.width),height=Math.max(map.scrollHeight,mapRect.height);
  if(!width||!height)return;
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('class',map.classList.contains('world-map-board')?'world-map-links':'journey-links');svg.setAttribute('viewBox',`0 0 ${width} ${height}`);
  svg.setAttribute('width',String(width));svg.setAttribute('height',String(height));svg.setAttribute('aria-hidden','true');
  const edges=[];
  for(const [sourceKey,level] of Object.entries(LEVELS)){
    if(level.isSecret)continue;
    const declared=Object.prototype.hasOwnProperty.call(level,'next')?level.next:LEVEL_NEXT[sourceKey];
    const targets=Array.isArray(declared)?declared:(declared?[declared]:[]);
    for(const targetKey of targets)if(LEVELS[targetKey]&&!LEVELS[targetKey].isSecret)edges.push({sourceKey,targetKey,secret:false});
  }
  // Las rutas ocultas solo se dibujan cuando el nodo se ha revelado.
  map.querySelectorAll('.world-map-node.secret[data-map-anchor]').forEach(node=>{
    edges.push({sourceKey:node.dataset.mapAnchor,targetKey:node.dataset.levelKey,secret:true});
  });
  edges.forEach(({sourceKey,targetKey,secret})=>{
    const source=map.querySelector(`[data-level-key="${sourceKey}"]`),target=map.querySelector(`[data-level-key="${targetKey}"]`);
    if(!source||!target)return;
    const a=source.getBoundingClientRect(),b=target.getBoundingClientRect();
    if(!a.width||!b.width)return;
    const x1=a.left-mapRect.left+a.width/2,y1=a.top-mapRect.top+a.height/2;
    const x2=b.left-mapRect.left+b.width/2,y2=b.top-mapRect.top+b.height/2;
    const dx=x2-x1,dy=y2-y1;
    // Conecta los bordes de las tarjetas, nunca su contenido. Calcula la
    // primera intersección de un rayo con el rectángulo de cada nodo.
    const edgePoint=(cx,cy,rect,tx,ty)=>{
      const vx=tx-cx,vy=ty-cy;
      if(!vx&&!vy)return{x:cx,y:cy};
      const scale=Math.min((rect.width/2)/Math.max(Math.abs(vx),.001),(rect.height/2)/Math.max(Math.abs(vy),.001));
      return{x:cx+vx*scale,y:cy+vy*scale};
    };
    const from=edgePoint(x1,y1,a,x2,y2),to=edgePoint(x2,y2,b,x1,y1);
    const bend=Math.max(28,Math.min(116,Math.abs(dx)*.42+Math.abs(dy)*.12));
    let curve;
    if(map.classList.contains('world-map-board')&&Math.abs(dy)>220){
      // Los cruces largos rodean las tarjetas por un corredor interior del
      // borde derecho y entran por arriba/abajo de cada nodo, sin pasar por
      // sus textos ni por los rótulos de bioma.
      const railX=width-38;
      const direction=Math.sign(dy),start=edgePoint(x1,y1,a,x1,y1+direction),finish=edgePoint(x2,y2,b,x2,y2+direction);
      const departY=start.y+direction*22,approachY=finish.y+direction*22;
      curve=`M ${start.x} ${start.y} C ${start.x} ${departY}, ${railX} ${departY}, ${railX} ${departY+direction*20} L ${railX} ${approachY-direction*20} C ${railX} ${approachY}, ${finish.x} ${approachY}, ${finish.x} ${finish.y}`;
    }else{
      curve= Math.abs(dx)>Math.abs(dy)
        ? `M ${from.x} ${from.y} C ${from.x+Math.sign(dx)*bend} ${from.y}, ${to.x-Math.sign(dx)*bend} ${to.y}, ${to.x} ${to.y}`
        : `M ${from.x} ${from.y} C ${from.x+bend} ${from.y+dy*.38}, ${to.x-bend} ${to.y-dy*.38}, ${to.x} ${to.y}`;
    }
    const path=document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',curve);
    path.setAttribute('class',secret?'world-map-link secret-link':(Game.completedLevels.includes(sourceKey)?'world-map-link completed':(!Game.unlockedLevels.includes(targetKey)?'world-map-link route-locked':'world-map-link')));
    path.dataset.from=sourceKey;path.dataset.to=targetKey;svg.appendChild(path);
  });
  map.prepend(svg);
}

// Lanza un nivel concreto: oculta menús, muestra HUD y carga el nivel.
function startLevel(key){
  hideAllOverlays();
  document.getElementById('hud').style.display = 'flex';
  Game.state = 'playing';
  Player.levelDeaths = 0;
  Player2.levelDeaths = 0;
  loadLevel(key);
}

// Pausa la partida y muestra el menú de pausa.
function pauseGame(){
  if(Game.state !== 'playing') return;
  Game.state = 'paused';
  if(typeof updateComboHUD === 'function') updateComboHUD();
  renderPauseControls();
  document.getElementById('pauseScreen').classList.add('show');
  Audio.playUi('confirm');
}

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

// Reanuda la partida desde la pausa.
function resumeGame(){
  Game.state = 'playing';
  hideAllOverlays();
  if(typeof updateComboHUD === 'function') updateComboHUD();
  Audio.playUi('confirm');
}
// Reinicia el nivel actual (desde pausa o game over).
function restartLevel(){
  hideAllOverlays();
  Game.state = 'playing';
  Player.levelDeaths = 0;
  Player2.levelDeaths = 0;
  loadLevel(Game.levelKey);
}
// Abandona la partida y vuelve al menú principal (con su música).
function quitToMenu(){
  hideAllOverlays();
  showMainMenu();
}
