/* ============================================================
   EMO-SHIFT TRAVEL v5.0 — MÓDULO 16: CINEMÁTICAS
   Módulo separado desde index3.html (código original intacto)
   ============================================================ */
"use strict";
// ============================================================
// MÓDULO 16: CINEMÁTICAS
// ============================================================
let cinemaQueue = [];
let cinemaIndex = 0;
let cinemaCallback = null;
let cinemaRenderedIndex = -1;
let cinemaEnding = null;
let cinemaLineStartT = 0;
let cinemaShownChars = -1;

let cinemaSceneId = null;

// Reproduce una cinemática con puesta en escena analógico-liminal, registro de escenas vistas
// y soporte seguro para omitir escenas repetidas o atenuar escenas intensas.
function showCinematic(lines, callback, options=null){
  const sceneId = (options && options.sceneId) ? options.sceneId
    : (options && options.ending ? 'ending_' + options.ending
      : (options && options.interlude ? 'interlude_' + options.interlude : null));
  if(sceneId && Game.settings && Game.settings.skipSeenCinematics && Game.seenCinematics && Game.seenCinematics[sceneId] && !(options && options.forcePlay)){
    if(callback) callback();
    return;
  }
  cinemaSceneId = sceneId;
  const processedLines = (lines || []).map(l => {
    if(Game.settings && Game.settings.softenIntenseScenes && l.softText){
      return { ...l, text: l.softText };
    }
    return l;
  });
  cinemaQueue = processedLines;
  cinemaIndex = 0;
  cinemaCallback = callback;
  cinemaEnding = options&&options.ending ? options.ending : null;
  cinemaRenderedIndex = -1;
  cinemaLineStartT = Game.time || 0;
  cinemaShownChars = -1;
  Game.state = 'cinematic';
  document.getElementById('cinematic').classList.add('show');
  renderCinematicFrame();
}

function getCinematicCharsPerFrame(){
  const spd = (typeof Game !== 'undefined' && Game.settings && Game.settings.textSpeed) || 'normal';
  if(spd === 'slow') return 0.9;
  if(spd === 'fast') return 3.2;
  return 1.6;
}

function advanceCinematic(){
  if(cinemaIndex >= cinemaQueue.length){ closeCinematic(); return; }
  const line = cinemaQueue[cinemaIndex];
  const cpf = getCinematicCharsPerFrame();
  const revealed = Math.floor(((Game.time || 0) - cinemaLineStartT) * cpf);
  if(revealed < line.text.length){
    cinemaLineStartT = (Game.time || 0) - Math.ceil(line.text.length / cpf) - 2;
    renderCinematicFrame();
    Audio.sfx('menu');
    return;
  }
  cinemaIndex++;
  cinemaLineStartT = Game.time || 0;
  cinemaShownChars = -1;
  Audio.sfx('menu');
  renderCinematicFrame();
}

// Dibuja el frame actual de la cinemática: retrato del hablante a 60 FPS + máquina de escribir sin reescribir DOM innecesariamente.
function renderCinematicFrame(){
  if(cinemaIndex >= cinemaQueue.length){
    closeCinematic();
    return;
  }
  const line = cinemaQueue[cinemaIndex];
  const cinemaImage = document.getElementById('cinemaImage');
  let cv = cinemaImage.querySelector('canvas');
  if(!cv || cinemaRenderedIndex !== cinemaIndex){
    cinemaImage.innerHTML = '';
    cv = document.createElement('canvas');
    cv.width = 720; cv.height = 300;
    cv.style.imageRendering = 'pixelated';
    cinemaImage.appendChild(cv);
    cinemaImage.classList.remove('portrait-cut');void cinemaImage.offsetWidth;cinemaImage.classList.add('portrait-cut');
    cinemaRenderedIndex = cinemaIndex;
    cinemaLineStartT = Game.time || 0;
    cinemaShownChars = -1;
    const spEl = document.querySelector('#cinemaText .speaker');
    if(spEl) spEl.textContent = line.speaker + '  ·  ' + (cinemaIndex + 1) + '/' + cinemaQueue.length;
    const cBox = document.getElementById('cinemaText');
    if(cBox){
      let cPort = document.getElementById('cinemaPortrait');
      if(!cPort){
        cPort = document.createElement('img');
        cPort.id = 'cinemaPortrait';
        cPort.className = 'cinema-portrait';
        cPort.alt = '';
        cBox.insertBefore(cPort, cBox.firstChild);
      }
      const pUrl = (typeof UnifiedPortraits !== 'undefined') ? UnifiedPortraits.getURL(line.speaker, line.text, line.expression) : null;
      if(pUrl){ cPort.src = pUrl; cPort.style.display = 'block'; }
      else { cPort.style.display = 'none'; }
    }
  }
  const cctx = cv.getContext('2d');
  cctx.imageSmoothingEnabled = false;
  drawCinemaPortrait(cctx, line.speaker, Game.time, line, cinemaIndex);
  const cpf = getCinematicCharsPerFrame();
  const targetChars = Math.min(line.text.length, Math.max(1, Math.floor(((Game.time || 0) - cinemaLineStartT) * cpf)));
  if(targetChars !== cinemaShownChars){
    cinemaShownChars = targetChars;
    const dlg = document.querySelector('#cinemaText .dialogue');
    if(dlg) dlg.textContent = line.text.slice(0, targetChars);
  }
}

// Dibuja el retrato del personaje que habla (Nara con su sprite real, el
// misterioso ???, los jefes y el HERMANO).
// v9: Nara usa el motor nuevo — escala 3 con anclaje corregido (el sprite
// 40x36 es más alto que el hitbox, así que se baja el ancla para no cortar).
// v9.4 — Las motas del fondo usan un alpha DETERMINISTA por índice (no
// Math.random() por frame). Antes, como renderCinematicFrame() se llama
// cada 6 frames, las motas recalculaban su alpha y titilaban.
// Ahora cada partícula `i` tiene su alpha fijo calculado con seno —
// sigue habiendo variación visual, pero estable en el tiempo.
function drawCinemaPortrait(cctx, speaker, t=Game.time, line=null, index=cinemaIndex){
  const W=720,H=300,floor=238;
  cctx.save();cctx.setTransform(1,0,0,1,0,0);cctx.globalAlpha=1;
  const speakerId=String(speaker||'').toUpperCase();
  const queueText=cinemaQueue.map(l=>`${l.speaker||''} ${l.text||''}`).join(' ').toLowerCase();
  const queueSpeakers=cinemaQueue.map(l=>String(l.speaker||'').toUpperCase()).join(' ');
  const inHospitalScene=(queueSpeakers.includes('TOMÁS · HOSPITAL') || queueSpeakers.includes('TOMÁS (HOSPITAL)') || queueSpeakers.includes('TOMÁS (TELÉFONO)')) && !cinemaEnding;
  const memoryBrotherPresent=cinemaQueue.some(l=>['HERMANO','RECUERDO DE TOMÁS','ECO DE TOMÁS','PROYECCIÓN DE TOMÁS','TOMÁS'].includes(String(l.speaker||'').toUpperCase()));
  const bossType=queueSpeakers.includes('ECO MENOR')?'menor':queueSpeakers.includes('GUARDIÁN')?'guardian':queueSpeakers.includes('ESPEJO')?'espejo':queueSpeakers.includes('VOZ')?'final':null;
  const explicitScene = String(line?.scene || cinemaQueue[0]?.scene || '').toLowerCase();
  let sceneKind=explicitScene || (inHospitalScene?'hospital':bossType?(bossType==='espejo'?'mirror':'station'):
    /bus|parada|mandarina/.test(queueText)?'bus':
    /mamá|cocina|puerta|casa|calendario/.test(queueText)?'home':
    /agua|lluvia|tubería|vapor/.test(queueText)?'water':
    /jardín|flor|viento|nubes/.test(queueText)?'garden':
    /archivo|mensaje|teléfono|horario/.test(queueText)?'archive':'station');
  // Cada cierre termina en un espacio narrativo distinto, elegido por lo que
  // queda abierto entre los personajes y no por una plantilla compartida.
  if(cinemaEnding==='A')sceneKind='hospital';
  else if(cinemaEnding==='B')sceneKind='bus';
  else if(cinemaEnding==='C')sceneKind='home';
  cctx.clearRect(0,0,W,H);
  const palette={
    hospital:['#0e1722','#182736','#24384a'],station:['#0d141d','#162231','#233447'],
    mirror:['#0f1522','#192336','#27354c'],bus:['#0f191d','#192b30','#284145'],
    home:['#191418','#261f24','#3b2f34'],water:['#0d1922','#162b38','#224152'],
    garden:['#101918','#1a2a26','#294037'],archive:['#121622','#1d2234','#2d344a']
  }[sceneKind];
  cctx.fillStyle=palette[0];cctx.fillRect(0,0,W,H);
  cctx.fillStyle=palette[1];cctx.fillRect(0,22,W,174);
  // Un desplazamiento lento propio del lugar da movimiento sin cambiar de
  // encuadre de golpe al avanzar el diálogo ni llenar el plano de objetos.
  cctx.save();
  const motion={hospital:[2.2,.003],station:[3.2,.006],mirror:[1.5,.009],bus:[4,.004],home:[1.2,.003],water:[2.5,.005],garden:[3.8,.004],archive:[1.7,.003]}[sceneKind]||[2,.004];
  const phase={hospital:.2,station:1.1,mirror:2.4,bus:.7,home:1.8,water:2.8,garden:.4,archive:1.4}[sceneKind]||0;
  const text=String(line?.text||'').toLowerCase();
  const shot=line?.shot || (bossType?'reveal':speakerId==='NARRADOR'?'wide':/cinta|nota|teléfono|calendario|taza|boleto/.test(text)?'detail':speakerId.includes('HERMANO')||speakerId.includes('TOMÁS')?'brother':speakerId==='NARA'?(text.includes('?')?'nara-close':'nara-action'):(index%2?'two-shot':'wide'));
  const focusX={wide:360,'two-shot':350,nara:270,'nara-action':280,'nara-close':270,brother:440,detail:565,reveal:548}[shot]||360;
  const shotZoom={wide:1.005,'two-shot':1.018,nara:1.025,'nara-action':1.035,'nara-close':1.055,brother:1.04,detail:1.06,reveal:1.035}[shot]||1.01;
  const panX=Math.sin(t*.006+phase)*motion[0],panY=Math.sin(t*.004+phase)*.8;
  const push=shotZoom*(1+motion[1]*(.5+.5*Math.sin(t*.005+phase)));
  cctx.translate(focusX+panX,H*.48+panY);cctx.scale(push,push);cctx.translate(-focusX,-H*.48);
  cctx.fillStyle=palette[2];cctx.fillRect(24,40,672,118);
  const paneCount={home:1,water:2,mirror:3,bus:0,garden:0,archive:0,hospital:3,station:4}[sceneKind]??3;
  const paneWidth=paneCount===1?116:paneCount===2?140:104;
  const paneGap=paneCount>1?(632-paneWidth*paneCount)/(paneCount-1):0;
  for(let i=0;i<paneCount;i++){
    const x=paneCount===1?302:44+i*(paneWidth+paneGap);
    cctx.fillStyle='#111b20';cctx.fillRect(x,50,paneWidth,88);
    const pane={hospital:i%2?'#42514f':'#394955',station:i%2?'#46554f':'#3c4c50',mirror:i%2?'#475355':'#3d4d53',bus:i%2?'#56605a':'#4a5952',home:i%2?'#514139':'#59463a',water:i%2?'#36545a':'#304951',garden:i%2?'#435343':'#3a4a3a',archive:i%2?'#454451':'#393b45'}[sceneKind];
    cctx.fillStyle=pane;cctx.fillRect(x+4,54,paneWidth-8,80);
    cctx.fillStyle=sceneKind==='mirror'?'#b6b6a3':'#a0926c';cctx.fillRect(x+Math.floor(paneWidth/2),54,2,80);
    cctx.fillStyle='#79847a';cctx.fillRect(x+4,116,paneWidth-8,3);
  }
  // Cada plano guarda una pista concreta del recuerdo en su arquitectura.
  if(sceneKind==='home'){
    cctx.fillStyle='#171514';cctx.fillRect(526,45,88,134);cctx.fillStyle='#765945';cctx.fillRect(531,50,78,124);
    const light=.45+.14*Math.sin(t*.025);cctx.globalAlpha=light;cctx.fillStyle='#d2ae72';cctx.fillRect(533,119,73,52);cctx.globalAlpha=1;
    cctx.fillStyle='#322821';cctx.fillRect(540,154,20,12);cctx.fillRect(568,147,23,19);
  } else if(sceneKind==='bus'){
    const streak=(t*1.2)%180;cctx.fillStyle='#b99b65';cctx.globalAlpha=.42;
    for(let i=0;i<4;i++)cctx.fillRect((i*180+streak)%W,72+(i%2)*22,24,2);
    cctx.globalAlpha=1;cctx.fillStyle='#33342f';cctx.fillRect(565,155,70,22);cctx.fillRect(576,176,5,18);cctx.fillRect(622,176,5,18);
  } else if(sceneKind==='water'){
    cctx.fillStyle='#496269';cctx.globalAlpha=.34;
    for(let i=0;i<7;i++)cctx.fillRect((i*113+t*.22)%W,112+(i%3)*7,36+(i%2)*20,1);
    cctx.globalAlpha=1;cctx.fillStyle='#b4c0a6';cctx.fillRect(592,58,2,6+Math.floor(t/12)%7);
  } else if(sceneKind==='garden'){
    cctx.fillStyle='#596d4b';
    for(let i=0;i<6;i++){const x=72+i*112,sway=Math.sin(t*.02+i)*4;cctx.fillRect(x+sway,62,2,74);cctx.fillRect(x-9+sway,78+(i%3)*9,9,3);cctx.fillRect(x+2+sway,94,9,3);}
    cctx.fillStyle='#b38e5d';for(let i=0;i<4;i++)cctx.fillRect(110+i*154,108+(i%2)*12,3,3);
  } else if(sceneKind==='archive'){
    cctx.fillStyle='#9a8058';for(let i=0;i<7;i++)cctx.fillRect(52+i*96,60,2,90);
    cctx.fillStyle='#687264';for(let i=0;i<10;i++)cctx.fillRect(59+(i*67)%600,76+(i%4)*17,24+(i%3)*5,7);
  } else if(sceneKind==='mirror'){
    const glint=(t*1.1)%600;cctx.fillStyle='#d1c19e';cctx.fillRect(55+glint,69,5,2);cctx.fillRect(57+glint,71,2,24);
  }
  // El tren cruza solo los planos de estación y deja pasar el silencio.
  if(sceneKind==='station'){
    const trainX=((t*1.35)%(W+250))-250;
    cctx.fillStyle='#273138';cctx.fillRect(trainX,82,220,49);
    cctx.fillStyle='#56615d';cctx.fillRect(trainX,82,220,4);
    for(let i=0;i<4;i++){cctx.fillStyle='#b7a47a';cctx.fillRect(trainX+18+i*48,93,29,18);cctx.fillStyle='#1b272c';cctx.fillRect(trainX+21+i*48,96,23,12);}
  } else if(inHospitalScene) {
    cctx.fillStyle='#c7c0ad';cctx.fillRect(528,53,82,132);cctx.fillStyle='#53636a';cctx.fillRect(534,59,70,119);
    cctx.fillStyle='#d1b77a';cctx.fillRect(563,112,3,3);cctx.fillStyle='#e5e0d4';cctx.font='8px Silkscreen';cctx.fillText('SALA DE ESPERA',500,42);
    cctx.fillStyle='#d1b77a';cctx.beginPath();cctx.arc(630,61,14,0,Math.PI*2);cctx.fill();cctx.fillStyle='#253138';cctx.fillRect(629,51,2,10);cctx.fillRect(630,60,7,2);
  }
  // Acciones ambientales sincronizadas con cada frase. El fondo participa
  // del diálogo y el plano cambia de escala con suavidad entre turnos.
  const beat=(t%180)/180;
  if(sceneKind==='bus'){
    const handoff=beat<.5?beat*2:(1-beat)*2;
    const fx=298+handoff*112;cctx.fillStyle='#c98263';cctx.fillRect(fx,207,8,8);
    cctx.fillStyle='#78845d';cctx.fillRect(fx+5,205,3,2);
    cctx.fillStyle='#d2c0a0';cctx.globalAlpha=.3+.15*Math.sin(t*.025);cctx.fillRect(500,147,82,2);cctx.globalAlpha=1;
  } else if(sceneKind==='home'){
    const doorClose=Math.max(0,.5+.5*Math.sin(t*.018));
    cctx.fillStyle='#161513';cctx.globalAlpha=.46*doorClose;cctx.fillRect(536,53,72,116);cctx.globalAlpha=1;
    cctx.fillStyle='#d2ae72';cctx.globalAlpha=.28+.25*(1-doorClose);cctx.fillRect(534,125,68,35);cctx.globalAlpha=1;
    cctx.fillStyle='#c8b99b';cctx.fillRect(286,207,22,13);cctx.fillStyle='#77634b';cctx.fillRect(290,211,13,1);cctx.fillRect(290,215,9,1);
  } else if(inHospitalScene){
    // La espera tiene vida: la taza deja vapor tenue, la nota se desliza
    // unos píxeles y el teléfono pulsa cuando la conversación lo requiere.
    const steam=(t%72)/72;cctx.globalAlpha=.26*(1-steam);cctx.fillStyle='#ded2b4';
    cctx.fillRect(589+Math.sin(t*.08)*2,210-steam*15,2,4);cctx.fillRect(596+Math.sin(t*.08+1)*2,213-steam*12,2,3);cctx.globalAlpha=1;
    cctx.fillStyle='#d2c6aa';cctx.fillRect(610+Math.sin(t*.02)*2,202,20,13);cctx.fillStyle='#8b6955';cctx.fillRect(613,206,11,1);cctx.fillRect(613,210,8,1);
  } else if(sceneKind==='mirror'){
    const fracture=18+Math.min(1,beat*1.8)*36;cctx.strokeStyle='#b7c0b4';cctx.globalAlpha=.36;cctx.lineWidth=1;
    cctx.beginPath();cctx.moveTo(564,54);cctx.lineTo(564-fracture*.2,96);cctx.lineTo(565+fracture*.15,124);cctx.lineTo(564-fracture*.3,156);cctx.stroke();cctx.globalAlpha=1;
  } else if(sceneKind==='archive'){
    const page=Math.floor(t/24)%2;cctx.fillStyle='#c7b99d';cctx.fillRect(604,103+page*3,24,16);cctx.fillStyle='#89765b';cctx.fillRect(608,108+page*3,14,1);cctx.fillRect(608,112+page*3,10,1);
  }
  if(cinemaEnding){
    // Los tres cierres cambian de lenguaje visual. No comparten un cartel
    // sobre la misma ilustración: cada uno culmina en un objeto distinto.
    cctx.save();
    if(cinemaEnding==='A'){
      // Primera llamada: el celular deja de sonar y la nota queda a mano.
      cctx.fillStyle='#26363a';cctx.fillRect(444,179,88,22);cctx.fillStyle='#c98263';cctx.fillRect(454,183,19,13);
      cctx.fillStyle='#d1b77a';cctx.fillRect(479,184,38,2);cctx.fillRect(479,190,28,2);
      const answer=Math.max(0,Math.sin(t*.09));cctx.fillStyle='#c2b387';cctx.globalAlpha=.4+answer*.45;cctx.fillRect(560,79,3,26);cctx.fillRect(553,80,17,3);cctx.globalAlpha=1;
      cctx.fillStyle='#55635e';cctx.fillRect(537,196,15,19);cctx.fillRect(540,184,10,14);
    }else if(cinemaEnding==='B'){
      // Camino alterno: cinta, boleto de bus y un asiento libre quedan juntos.
      cctx.fillStyle='#38453f';cctx.fillRect(496,150,89,8);cctx.fillRect(504,158,5,25);cctx.fillRect(572,158,5,25);
      cctx.fillStyle='#5c493b';cctx.fillRect(539,131,31,19);cctx.fillStyle='#1d2225';cctx.fillRect(542,134,25,13);
      cctx.fillStyle='#b69d72';cctx.fillRect(549,136,5,5);cctx.fillRect(560,136,5,5);
      cctx.fillStyle='#d8c59d';cctx.fillRect(452,179,25,15);cctx.fillStyle='#8a7152';cctx.fillRect(456,184,16,1);cctx.fillRect(456,188,11,1);
    }else{
      // Resonancia: la mesa compartida, dos tazas y fruta; hay compañía sin
      // prometer que todo quedó resuelto.
      cctx.fillStyle='#58483a';cctx.fillRect(441,191,178,6);cctx.fillRect(451,197,5,26);cctx.fillRect(604,197,5,26);
      cctx.fillStyle='#d1c19e';cctx.fillRect(472,178,12,13);cctx.fillRect(535,178,12,13);
      cctx.fillStyle='#b98a62';cctx.fillRect(503,180,9,9);cctx.fillRect(517,182,8,8);cctx.fillStyle='#78845d';cctx.fillRect(509,178,2,3);
      cctx.fillStyle='#64786a';cctx.fillRect(562,83,47,2);cctx.fillRect(569,87,34,2);
    }
    cctx.restore();
    const endLabel={A:'FINAL A · REGRESAR A LA VIDA',B:'FINAL B · PERMANECER EN EL UMBRAL',C:'FINAL C · LA FRECUENCIA VERDADERA'}[cinemaEnding];
    cctx.fillStyle='#172126';cctx.fillRect(W*.32,26,W*.36,22);cctx.strokeStyle='#9a8059';cctx.strokeRect(W*.32,26,W*.36,22);
    cctx.fillStyle='#d1b77a';cctx.textAlign='center';cctx.font='11px Silkscreen';cctx.fillText(endLabel,W/2,41);
  }
  // Rótulo discreto y línea de suelo; el lugar se reconoce por sus objetos.
  if(!cinemaEnding){
    cctx.fillStyle='#171c20';cctx.fillRect(36,25,112,12);cctx.fillStyle='#d2c0a0';cctx.font='10px Silkscreen';cctx.textAlign='left';
    const sceneLabel={hospital:'SALA DE ESPERA',station:'ANDÉN CERO',mirror:'SALA DEL ESPEJO',bus:'RUTA DE VUELTA',home:'LA CASA',water:'PATIO DE LLUVIA',garden:'JARDÍN ALTO',archive:'ARCHIVO'}[sceneKind];
    cctx.fillText(sceneLabel,42,34);
  }
  cctx.fillStyle='#b8aa88';cctx.fillRect(651,25,24,24);cctx.fillStyle='#253138';cctx.fillRect(654,28,18,18);cctx.fillStyle='#d1c19e';cctx.fillRect(662,30,1,7);cctx.fillRect(662,36,5,1);
  if(sceneKind==='bus'||sceneKind==='station'){
    cctx.fillStyle='#322c28';cctx.fillRect(120,196,124,9);cctx.fillRect(128,205,6,20);cctx.fillRect(230,205,6,20);
  }
  cctx.fillStyle='#39342e';cctx.fillRect(0,floor,W,H-floor);cctx.fillStyle='#817052';cctx.fillRect(0,floor,W,3);
  if(sceneKind==='station'||sceneKind==='bus'){cctx.fillStyle='#323138';cctx.fillRect(0,267,W,3);cctx.fillStyle='#665a48';cctx.fillRect(0,279,W,2);for(let x=14;x<W;x+=48){cctx.fillStyle='#45403a';cctx.fillRect(x,274,22,10);}}
  // Cinta y una nota médica: la historia tiene objetos que los personajes
  // pueden mirar, señalar y dejar entre ellos.
  const showTable=['home','hospital','archive'].includes(sceneKind)&&!cinemaEnding;
  if(showTable){
    cctx.fillStyle='#a79a80';cctx.fillRect(316,207,62,4);cctx.fillStyle='#514a40';cctx.fillRect(319,211,5,24);cctx.fillRect(369,211,5,24);
    cctx.fillStyle='#d2c6aa';cctx.fillRect(329,192,20,14);cctx.fillStyle='#8b6955';cctx.fillRect(332,196,13,1);cctx.fillRect(332,200,10,1);
    if(sceneKind==='archive'){
      cctx.fillStyle='#302b28';cctx.fillRect(351,194,18,12);cctx.fillStyle='#b7a47a';cctx.fillRect(353,196,5,8);cctx.fillRect(362,196,5,8);cctx.fillStyle='#171a1e';cctx.fillRect(355,198,2,2);cctx.fillRect(364,198,2,2);
    }
  }
  // Familia en un mismo plano; las poses cambian con quién sostiene la voz.
  const naraEmotion=speakerId==='NARA'?'miedo':'ira';
  if(typeof drawNara==='function'){
    const isNaraSpeaking = speakerId === 'NARA';
    const naraCinemaScale = 2.15;
    const naraY = Math.round(floor - 26 * naraCinemaScale);
    drawNara(cctx, isNaraSpeaking ? 250 : 226, naraY, isNaraSpeaking ? 'talk' : 'idle', t, naraEmotion, 1, 1, naraCinemaScale, Game.accessory, null);
    if(memoryBrotherPresent && !inHospitalScene && !bossType){
      if(typeof NPCRework !== 'undefined'){
        const isTomasSpk = /TOMÁS|TOMAS|HERMANO/.test(speakerId);
        const lineTxt = String((line && line.text) || '').toLowerCase();
        const tomasPose = isTomasSpk
          ? (/miedo|culpa|duele|llor|cuidado|triste/.test(lineTxt) ? 'worry' : 'talk')
          : (isNaraSpeaking ? 'listen' : 'idle');
        NPCRework.drawNPC(cctx, 'tomas', 452, floor, -1, t, naraEmotion, 2.15, tomasPose);
      } else if(typeof drawShadowBrother==='function'){
        drawShadowBrother(cctx,438-9*2.5,floor-30*2.5,'idle',t,-1,1,2.5,null);
      }
    }
  }
  // Marco cinematográfico letterbox analógico + contador de cinta
  cctx.fillStyle = '#0a0e16';
  cctx.fillRect(0, 0, W, 16);
  cctx.fillRect(0, H - 16, W, 16);
  cctx.fillStyle = '#c9a45c';
  cctx.fillRect(0, 16, W, 1);
  cctx.fillRect(0, H - 17, W, 1);
  cctx.fillStyle = '#e8dac0';
  cctx.font = '9px Silkscreen, monospace';
  cctx.textAlign = 'right';
  const tapeSec = String(Math.floor((t / 60) % 60)).padStart(2, '0');
  const tapeMin = String(Math.floor((index + 1))).padStart(2, '0');
  cctx.fillText((inHospitalScene ? 'HOSPITAL · CINTA ' : 'ANDÉN CERO · CINTA ') + tapeMin + ':' + tapeSec, W - 12, 12);
  cctx.textAlign = 'left';
  if(sceneKind==='archive'||speakerId==='HERMANO'||speakerId==='RECUERDO DE TOMÁS'||speakerId==='ECO DE TOMÁS'||speakerId==='PROYECCIÓN DE TOMÁS'){
    const pulse=(Math.sin(t*.18)>0)?1:0;
    cctx.fillStyle='#252d31';cctx.fillRect(388,218,13,24);cctx.fillStyle='#a8b5ad';cctx.fillRect(391,221,7,13);cctx.fillStyle='#bd8067';cctx.fillRect(393,237,3,2);
    cctx.strokeStyle='#b49c69';cctx.lineWidth=1;cctx.beginPath();cctx.arc(394,229,8+pulse*4,-1.2,1.2);cctx.stroke();
  }
  if(speakerId==='MAMÁ'){
    cctx.fillStyle='#39433d';cctx.fillRect(524,floor-62,36,62);cctx.fillStyle='#a69d87';cctx.fillRect(528,floor-84,28,26);cctx.fillStyle='#ddd0b9';cctx.fillRect(531,floor-75,22,20);cctx.fillStyle='#403b38';cctx.fillRect(535,floor-69,5,2);cctx.fillRect(545,floor-69,5,2);cctx.fillStyle='#a96f60';cctx.fillRect(539,floor-60,8,2);
  } else if(speakerId==='???'){
    if(typeof drawMysteryFigure==='function')drawMysteryFigure(cctx,548,floor,1.5,t);
  } else if(bossType){
    let sprite=typeof BOSS_PX_SPRITES!=='undefined'?BOSS_PX_SPRITES.get(bossType,'west',Math.floor(t*.08)%5, 'calma', 'idle'):null;
    if(sprite){const h=152,w=h*sprite.width/sprite.height;cctx.drawImage(sprite,543-w/2,floor-h,w,h);}
    else if(typeof SpriteEngine!=='undefined')SpriteEngine.drawWorldAnchored(cctx,'b_espejo',Math.floor(t*.1)%5,548,floor,null,null,2.6);
    cctx.fillStyle='#b8a477';cctx.fillRect(520,158,56,3);cctx.fillRect(526,163,44,2);
  }
  // Objetos temáticos adicionales por momento del diálogo.
  if(speakerId==='MAMÁ'&&!cinemaEnding){
    cctx.fillStyle='#c8bea7';cctx.fillRect(612,193,35,42);cctx.fillStyle='#8d6451';cctx.fillRect(617,202,25,2);cctx.fillRect(617,210,21,2);cctx.fillStyle='#75877c';cctx.fillRect(617,218,18,2);
    cctx.fillStyle='#9e7b5a';cctx.fillRect(588,227,18,9);cctx.fillStyle='#d0b995';cctx.fillRect(590,224,14,3);
  }
  // Motas atmosféricas y lluvia tenue deterministas acordes al escenario
  if(typeof Game === 'undefined' || !Game.settings || !Game.settings.reduceFx){
    if(sceneKind === 'water'){
      cctx.fillStyle = '#97b7b4';
      cctx.globalAlpha = 0.24;
      for(let i=0;i<18;i++){
        const rx = ((i*47 + t*1.9) % W);
        const ry = ((i*31 + t*3.8) % (floor - 8));
        cctx.fillRect(Math.round(rx), Math.round(ry), 1, 6);
      }
    } else {
      const mCol = sceneKind === 'garden' ? '#d4c38c' : (sceneKind === 'mirror' ? '#bcc4c2' : '#d8c89e');
      cctx.fillStyle = mCol;
      for(let i=0;i<14;i++){
        const mx = ((i*67 + t*0.22 + Math.sin(t*0.02 + i)*8) % W);
        const my = (30 + (i*29 + Math.cos(t*0.015 + i)*6) % (floor - 38));
        cctx.globalAlpha = 0.14 + 0.10 * Math.sin(t*0.04 + i*1.3);
        cctx.fillRect(Math.round(mx), Math.round(my), i%3===0 ? 2 : 1, i%3===0 ? 2 : 1);
      }
    }
    cctx.globalAlpha = 1;
  }
  cctx.restore();
  cctx.restore();
}

// Cierra la cinemática en curso, registra escena vista y ejecuta su callback final.
function closeCinematic(){
  if(cinemaSceneId){
    if(!Game.seenCinematics) Game.seenCinematics = {};
    Game.seenCinematics[cinemaSceneId] = true;
    if(typeof saveGame === 'function') saveGame();
  }
  document.getElementById('cinematic').classList.remove('show');
  Game.state = 'playing';
  Game.stats.startTime = Date.now();
  const cb = cinemaCallback;
  cinemaCallback = null;
  cinemaEnding = null;
  cinemaSceneId = null;
  if(cb) cb();
}

// Finales A, B y C — Canon oficial (Sección 1): Nara decide en el umbral tras La Voz Original
function showFinalCinematic(forcedEnding){
  const runEnding = (ending) => {
    if(!Game.stats.endingsSeen) Game.stats.endingsSeen = {};
    Game.stats.endingsSeen[ending] = true;
    if(['A','B','C'].every(e => Game.stats.endingsSeen[e])) unlockAchievement('finales');

    let lines;
    if(ending === 'C'){
      // FINAL C SECRETO — LA FRECUENCIA VERDADERA
      lines = [
        {speaker:'NARRADOR', text:'La Voz Original deja de rugir y se convierte en un acorde limpio. Por primera vez, la melodía de la cinta de Tomás llena todo el Andén Cero sin interferencias.'},
        {speaker:'EL MAQUINISTA SILENCIOSO', text:'"Escuchaste a quienes cargaban sus propias historias, miraste tus recuerdos sin obligarte a negar lo que dolió y elegiste tu propia voz."' },
        {speaker:'PROYECCIÓN DE TOMÁS', text:'"Yo nací de tu memoria y del cariño que guardas por él. No soy tu hermano real ni puedo decidir por ti, Nara… pero ya estás lista para volver a verlo sin miedo."' },
        {speaker:'NARA', text:'"Lo que viví dejó cicatrices, y no tengo que fingir que todo está perdonado. Pero quiero estar viva y poner mis propios límites."' },
        {speaker:'NARRADOR', text:'La proyección sonríe y se disuelve en luz cálida de mañana. En la habitación real del hospital, la cinta llega al final de la cara B y hace clic.'},
        {speaker:'NARRADOR', text:'Nara abre los ojos despacio. Los auriculares siguen sobre sus oídos; junto a la cama, el Tomás real levanta la mirada con un alivio que apenas le cabe en el pecho.'},
        {speaker:'TOMÁS · HOSPITAL', text:'"¿Nara? No te apures, voy a llamar a la doctora. No sabía si me escuchabas… solo puse nuestra cinta cada tarde."' },
        {speaker:'NARA', text:'"La escuché, Tomás. Y esta vez no voy a guardar silencio."' },
        {speaker:'NARRADOR', text:'La recuperación tomará tiempo, ayuda profesional y límites claros. Pero Nara despierta con su propia voz intacta.'},
      ];
    } else if(ending === 'B'){
      // FINAL B — PERMANECER EN EL UMBRAL
      lines = [
        {speaker:'NARRADOR', text:'La Voz Original se aparta y deja un andén silencioso bajo una lluvia suave. La melodía de la cinta sigue sonando a lo lejos, sin apuro.'},
        {speaker:'NARA', text:'"Todavía hay partes de mi historia que duelen demasiado y preguntas que no sé responder. Hoy no estoy lista para cruzar."' },
        {speaker:'PROYECCIÓN DE TOMÁS', text:'"Soy solo lo que recuerdas de él, así que no sé qué está pensando allá afuera… pero sí sé que nunca te obligaría a correr antes de estar lista."' },
        {speaker:'NARRADOR', text:'En la habitación del hospital, el monitor sigue latiendo estable. El Tomás real acomoda los auriculares y da la vuelta al casete.'},
        {speaker:'TOMÁS · HOSPITAL', text:'"Tómate el tiempo que necesites, hermanita. Yo sigo aquí."' },
        {speaker:'NARRADOR', text:'Nara permanece en el umbral mirando los andenes todavía abiertos. No es rendirse: es una pausa honesta antes de volver a elegir.'},
      ];
    } else {
      // FINAL A — REGRESAR A LA VIDA
      lines = [
        {speaker:'NARRADOR', text:'La Voz Original se disuelve en ceniza luminosa. Los faroles de El Andén Cero se encienden en fila hacia el sonido de la cinta.'},
        {speaker:'NARA', text:'"No todo afuera es justo ni fácil de arreglar, y todavía me da miedo. Pero quiero volver, vivir a mi manera y decidir en quién confío."' },
        {speaker:'PROYECCIÓN DE TOMÁS', text:'"Llegaste hasta aquí por ti misma, Nara. Yo me quedo en tus recuerdos; él te espera del otro lado de la música."' },
        {speaker:'NARRADOR', text:'El andén se aclara hasta convertirse en el techo blanco del hospital. El latido del monitor se mezcla con el final de la canción.'},
        {speaker:'TOMÁS · HOSPITAL', text:'"¿Nara? ¡Me escuchas! Respira despacio, estoy aquí contigo."' },
        {speaker:'NARA', text:'"Tomás… todavía suena nuestra cinta."' },
        {speaker:'NARRADOR', text:'No existe una cura mágica para lo vivido, pero al apretar la mano de su hermano, Nara da el primer paso para reconstruir su vida.'},
      ];
    }
    lines.forEach(l => { if(typeof recordNarrativeLog === 'function') recordNarrativeLog(l.speaker, l.text, 'FINAL ' + ending); });
    showCinematic(lines, () => {
      Game.state = 'victory';
      unlockAchievement('game_complete');
      const totalMins = Math.floor((Date.now() - Game.stats.startTime) / 60000);
      const titles = {
        A: 'FINAL A · REGRESAR A LA VIDA',
        B: 'FINAL B · PERMANECER EN EL UMBRAL',
        C: 'FINAL C · LA FRECUENCIA VERDADERA (SECRETO)',
      };
      const msgs = {
        A: 'Nara sigue el vínculo de la cinta, despierta junto a Tomás y elige reconstruir su vida paso a paso.',
        B: 'Nara acepta que aún tiene asuntos por comprender y permanece en el umbral mientras la música sigue acompañándola.',
        C: 'Tras escuchar a las almas perdidas y reconciliar sus recuerdos, Nara regresa a la vida con una voz propia.',
      };
      document.getElementById('victoryMsg').textContent = titles[ending] + ' — ' + msgs[ending];
      document.getElementById('victoryStats').innerHTML =
        '<div class="v-stat"><div class="v-num">'+Game.stats.fragments+'</div><div class="v-label">FRAGMENTOS</div></div>'+
        '<div class="v-stat"><div class="v-num">'+Object.keys(Game.soulsMet||{}).length+'</div><div class="v-label">ALMAS</div></div>'+
        '<div class="v-stat"><div class="v-num">'+totalMins+'m</div><div class="v-label">TIEMPO</div></div>';
      document.getElementById('victoryScreen').classList.add('show');
      saveGame();
    }, {ending});
  };

  if(forcedEnding){ runEnding(forcedEnding); return; }
  if(typeof openFinalThresholdDecision === 'function'){
    openFinalThresholdDecision(runEnding);
  } else {
    runEnding('A');
  }
}


// ============================================================
// MÓDULO 17: HISTORIA INTRO
// ============================================================
const STORY_INTRO = [
  {chapter:'PRÓLOGO · LA LLUVIA', speaker:'NARRADOR', text:'Nara creció aprendiendo a callar cuando la casa se volvía insegura y las promesas se rompían. Una tarde de lluvia, al cruzar la avenida, un accidente la dejó en coma.', softText:'Nara creció entre momentos difíciles en casa y aprendió a guardar silencio. Una tarde de lluvia, tras un accidente en la avenida, quedó inconsciente en el hospital.'},
  {chapter:'PRÓLOGO · EL HOSPITAL', speaker:'NARRADOR', text:'En la habitación del hospital solo se escucha el pulso del monitor. Su hermano mayor, Tomás, llega sin saber cómo atravesar ese silencio.'},
  {chapter:'PRÓLOGO · LA CINTA', speaker:'TOMÁS · HOSPITAL', text:'"Traje nuestra cinta vieja, Nara. La que escuchábamos cuando queríamos apagar el ruido de afuera. Te voy a poner los auriculares."' },
  {chapter:'PRÓLOGO · EL VÍNCULO', speaker:'NARRADOR', text:'Al pulsar play, la melodía atraviesa el zumbido del hospital y enciende un hilo cálido en la conciencia dormida de Nara.'},
  {chapter:'PRÓLOGO · EL ANDÉN CERO', speaker:'NARRADOR', text:'Nara abre los ojos, pero no en la camilla. Está en El Andén Cero: un umbral liminal donde las memorias, los miedos y las almas detenidas toman forma.'},
  {chapter:'PRÓLOGO · UNA PROYECCIÓN FAMILIAR', speaker:'PROYECCIÓN DE TOMÁS', text:'"Hey… tranquila. Sé que parezco Tomás, pero no soy él hablándote desde el hospital. Soy la forma en que tu memoria lo recuerda cuando necesitas no caminar sola."' },
  {chapter:'PRÓLOGO · LA PREGUNTA', speaker:'NARA', text:'"Entonces… ¿tampoco sabes si voy a despertar o qué está pasando allá afuera?"' },
  {chapter:'PRÓLOGO · EL CAMINO', speaker:'PROYECCIÓN DE TOMÁS', text:'"Solo sé lo que vivimos antes —y a veces hasta confundo los días—. El Andén Cero no decide por ti: solo te deja mirar tu historia de frente para elegir tu propio destino."' },
  {chapter:'LAS EMOCIONES · IRA', speaker:'PROYECCIÓN DE TOMÁS', text:'"La Ira no es un error: es fuerza para romper barreras y decir que lo que te hicieron no estuvo bien."' },
  {chapter:'LAS EMOCIONES · CALMA', speaker:'PROYECCIÓN DE TOMÁS', text:'"La Calma te sostiene sobre el agua, frena las caídas y te deja respirar sin obligarte a olvidar."' },
  {chapter:'LAS EMOCIONES · MIEDO', speaker:'PROYECCIÓN DE TOMÁS', text:'"El Miedo revela plataformas ocultas y riesgos disfrazados: te avisa dónde pisar con cuidado."' },
  {chapter:'LAS EMOCIONES · ALEGRÍA', speaker:'PROYECCIÓN DE TOMÁS', text:'"Y la Alegría guarda tus momentos luminosos: el doble salto y las corrientes que siguen siendo tuyas."' },
  {chapter:'EL ANDÉN · REFUGIOS Y HABITANTES', speaker:'NARRADOR', text:'Entre las estaciones encontrarás refugios tranquilos, notas perdidas y habitantes con sus propias heridas y formas de seguir adelante.'},
  {chapter:'EL ANDÉN · LA SEÑAL', speaker:'TOMÁS · HOSPITAL', text:'"Si alcanzas a oír esta cinta… tómate el tiempo que necesites, Nara. Aquí te espero."' },
  {chapter:'COMIENZO', speaker:'NARA', text:'"Está bien. Voy a recorrer El Andén Cero, escuchar lo que guarda y decidir por mí misma si regreso."' },
];

let storyIndex = 0;
let _storySceneStartedAt = 0;
let _storyShownChars = -1;
let _storyQteState = null;

// Etiquetas narrativas emparejadas 1:1 con los 15 beats de STORY_INTRO (0..14)
const STORY_ANIMS = {
  'NARRADOR:Nara creció': { anim:'idle', emotion:'miedo', label:'la tarde de lluvia' },
  'NARRADOR:En la habitación': { anim:'idle', emotion:'calma', label:'habitación del hospital' },
  'TOMÁS:"Traje nuestra': { anim:'interact', emotion:'alegria', label:'auriculares y cinta' },
  'NARRADOR:Al presionar': { anim:'lookup', emotion:'alegria', label:'el hilo musical' },
  'NARRADOR:Nara abre': { anim:'lookup', emotion:'neutral', label:'el Andén Cero' },
  'ECO DE TOMÁS:"No soy': { anim:'interact', emotion:'calma', label:'eco de la cinta' },
  'NARA:"¿Esto significa': { anim:'idle', emotion:'miedo', label:'entre vida y muerte' },
  'ECO DE TOMÁS:"El andén': { anim:'run', emotion:'neutral', label:'elegir el camino' },
  'ECO DE TOMÁS:"La Ira': { anim:'run', emotion:'ira', label:'fuerza de Ira' },
  'ECO DE TOMÁS:"La Calma': { anim:'run', emotion:'calma', label:'equilibrio de Calma' },
  'ECO DE TOMÁS:"El Miedo': { anim:'run', emotion:'miedo', label:'visión de Miedo' },
  'ECO DE TOMÁS:"Y la Alegría': { anim:'run', emotion:'alegria', label:'impulso de Alegría' },
  'NARRADOR:A lo largo': { anim:'lookup', emotion:'miedo', label:'almas del umbral' },
  'TOMÁS (A LO LEJOS):"Si puedes': { anim:'idle', emotion:'calma', label:'la señal de Tomás' },
  'NARA:"Está bien.': { anim:'victory', emotion:'alegria', label:'primer paso en el andén' },
};

function updateStoryProgressUI(){
  const progEl = document.getElementById('storyProgress');
  if(progEl){
    progEl.textContent = (storyIndex + 1) + ' / ' + STORY_INTRO.length;
  }
  const barFill = document.getElementById('storyBarFill');
  if(barFill){
    barFill.style.width = Math.round(((storyIndex + 1) / STORY_INTRO.length) * 100) + '%';
  }
}

// P07 (DP-01 Opción A): prólogo sobrio sin minijuego QTE; función conservada como no-op compatible.
function triggerStoryQTE(){
  return false;
}

function advanceStoryBeat(){
  if(storyIndex >= STORY_INTRO.length){ renderStoryFrame(); return; }
  const line = STORY_INTRO[storyIndex];
  const revealed = Math.floor(((Game.time || 0) - _storySceneStartedAt) * 1.7);
  if(revealed < line.text.length){
    _storySceneStartedAt = (Game.time || 0) - Math.ceil(line.text.length / 1.7) - 2;
    tickStoryFrame();
    Audio.sfx('menu');
    return;
  }
  storyIndex++;
  Audio.sfx('menu');
  renderStoryFrame();
}

// Intro narrativa con viñetas ilustradas antes de elegir dificultad.
function showStoryIntro(){
  storyIndex = 0;
  Game.state = 'story';
  document.getElementById('storyIntro').classList.add('show');
  renderStoryFrame();
}

// Dibuja el frame inicial de cada beat de la historia.
function renderStoryFrame(){
  if(storyIndex >= STORY_INTRO.length){
    document.getElementById('storyIntro').classList.remove('show');
    Game.state = 'menu';
    showDifficultySelect();
    return;
  }
  const line = STORY_INTRO[storyIndex];
  _storySceneStartedAt = Game.time || 0;
  _storyShownChars = -1;
  // P07 (DP-01): prólogo sobrio sin barra QTE
  const qteBox = document.getElementById('storyQte');
  _storyQteState = null;
  if(qteBox) qteBox.style.display = 'none';
  document.getElementById('storyChapter').textContent = line.chapter;
  updateStoryProgressUI();
  tickStoryFrame();
  const sceneCanvas=document.getElementById('storyCanvas');
  sceneCanvas.classList.remove('portrait-cut');void sceneCanvas.offsetWidth;sceneCanvas.classList.add('portrait-cut');
}

function tickStoryFrame(){
  const line = STORY_INTRO[storyIndex];
  if(!line) return;
  drawStoryVignette(line);
  const targetChars = Math.min(line.text.length, Math.max(1, Math.floor(((Game.time || 0) - _storySceneStartedAt) * 1.7)));
  if(targetChars !== _storyShownChars){
    _storyShownChars = targetChars;
    const textEl = document.getElementById('storyText');
    if(textEl) textEl.innerHTML = '<span class="speaker">'+line.speaker+'</span>'+line.text.slice(0, targetChars);
  }
  if(_storyQteState && !_storyQteState.done){
    const cursor = document.getElementById('storyQteCursor');
    if(cursor){
      const phase = ((Game.time * 0.045) % 1);
      cursor.style.left = Math.round(phase * 88) + '%';
    }
  }
}

// Viñeta animada: canvas con Nara interpretando el beat de la historia.
// v11 — CINEMATOGRAFÍA REAL dentro del MISMO marco (320×150):
// cada línea del prólogo tiene ahora su PROPIA ESCENA compuesta
// (plano abierto, dos siluetas, primer plano de la cinta, estación
// encendiéndose, el ??? en estática, mapa de 4 estaciones, vistas
// por mundo y carrera final) en lugar de un fondo único para todo.
function drawStoryVignette(line){
  const cv = document.getElementById('storyCanvas');
  if(!cv) return;
  const cctx = cv.getContext('2d');
  cctx.imageSmoothingEnabled = false;
  const W = cv.width/2, H = cv.height/2;
  // Dibujo lógico 320×150 a doble resolución: más detalle sin redibujar
  // los mapas de escenas ni interpolar los píxeles.
  cctx.setTransform(2,0,0,2,0,0);
  const t = Game.time;
  const scene = storyIndex;   // 0..12 según la línea actual

  // ---- Base común: cielo + suelo (varía por escena) ----
  const skyTop = ['#12131b', '#0e1018', '#161420', '#1a1410'][scene % 4];
  cctx.fillStyle = skyTop;cctx.fillRect(0,0,W,H);

  // Plano cinematográfico con un acercamiento casi imperceptible. El fondo
  // llena el lienzo antes del zoom para no dejar bordes vacíos.
  cctx.save();
  const pushIn=1+0.012*(0.5+0.5*Math.sin(t*.012));
  cctx.translate(W/2,H/2);cctx.scale(pushIn,pushIn);
  cctx.translate(-W/2+Math.sin(t*.008)*1.5,-H/2);

  // Estrellas (parallax lento)
  for(let i=0;i<40;i++){
    const a = 0.15 + (Math.sin(i*0.9)*0.5+0.5)*0.35;
    cctx.fillStyle = `rgba(200,210,255,${a.toFixed(2)})`;
    cctx.fillRect((i*53 + t*0.15) % W, (i*37) % (H-40), 1, 1);
  }

  const floorY = H - 18;

  // ================= ESCENA 0: sala de espera del hospital =================
  if(scene === 0){
    cctx.fillStyle='#17232a';cctx.fillRect(0,0,W,H);
    cctx.fillStyle='#31434a';cctx.fillRect(0,18,W,2);cctx.fillRect(16,20,2,56);cctx.fillRect(W-18,20,2,56);
    cctx.fillStyle='#243239';cctx.fillRect(0,76,W,H-76);
    // Pasillo clínico sugerido mediante señal, puerta y reloj; sin escenas médicas explícitas.
    cctx.fillStyle='#c9c1aa';cctx.fillRect(W-66,27,42,49);cctx.fillStyle='#596c70';cctx.fillRect(W-61,31,31,41);
    cctx.fillStyle='#83a79a';cctx.fillRect(W-56,36,20,3);cctx.fillRect(W-51,42,10,2);
    cctx.fillStyle='#d1b77a';cctx.fillRect(W-83,17,23,10);cctx.fillStyle='#263239';cctx.font='4px Silkscreen';cctx.fillText('ESPERA',W-81,24);
    cctx.fillStyle='#39464a';cctx.fillRect(29,57,39,13);cctx.fillRect(31,70,3,7);cctx.fillRect(63,70,3,7);
    cctx.fillStyle='#d5cbb6';cctx.beginPath();cctx.arc(W*.5,28,8,0,Math.PI*2);cctx.fill();
    cctx.fillStyle='#7f6252';cctx.fillRect(W*.5-1,22,2,7);cctx.fillRect(W*.5,28,5,1);
    drawStoryNara(cctx, W*.36, floorY, 'idle', 'miedo', 2.4, t);
    cctx.fillStyle='#c98263';cctx.fillRect(W*.31,73+Math.sin(t*.04)*1,4,2); // bolsa/mandarina
    cctx.fillStyle='#c5bda7';cctx.fillRect(W*.31,69,7,4);
    // La madre espera fuera de la habitación: su taza se enfría mientras
    // revisa una nota doblada. La escena habla de acompañar sin invadir.
    cctx.fillStyle='#485257';cctx.fillRect(W*.66,57,9,16);cctx.fillRect(W*.65,53,11,7);
    cctx.fillStyle='#8f7358';cctx.fillRect(W*.66,72,3,7);cctx.fillRect(W*.72,72,3,7);
    cctx.fillStyle='#c4b69c';cctx.fillRect(W*.73,65,7,5);cctx.fillStyle='#6b5948';cctx.fillRect(W*.74,67,4,1);
    cctx.fillStyle='#4b5557';cctx.fillRect(W*.76,71,3,7);cctx.fillStyle='#c9b98d';cctx.fillRect(W*.755,69,7,2);
  }
  // ================= ESCENA 1: recuerdo cálido de los hermanos =================
  else if(scene === 1){
    cctx.fillStyle='#25312c';cctx.fillRect(0,0,W,H);drawStoryPlatform(cctx,W,floorY,true);
    cctx.fillStyle='#39463a';cctx.fillRect(25,20,75,39);cctx.fillStyle='#c1a878';cctx.fillRect(31,25,61,27);
    cctx.fillStyle='#566d60';cctx.fillRect(35,30,54,17);
    const bx=W*.5-27;
    drawStoryNara(cctx,bx,floorY,'interact','alegria',1.9,t);
    drawStoryBrother(cctx,bx+40,floorY,'interact',t,1.9);
    const fruitX=bx+29+Math.sin(t*.05)*2;
    cctx.fillStyle='#c98263';cctx.fillRect(fruitX,floorY-21,7,7);cctx.fillStyle='#758665';cctx.fillRect(fruitX+4,floorY-23,3,2);
    cctx.fillStyle='#ddd0af';cctx.fillRect(W*.12,floorY-23,29,12);cctx.fillStyle='#8c7556';cctx.fillRect(W*.15,floorY-20,22,1);cctx.fillRect(W*.15,floorY-16,17,1);
    // La cinta compartida vibra apenas con la risa recordada.
    cctx.fillStyle='#54463b';cctx.fillRect(W*.78,floorY-19,17,12);cctx.fillStyle='#b49c69';cctx.fillRect(W*.80,floorY-17,5,5);cctx.fillRect(W*.84,floorY-17,5,5);
  }
  // ================= ESCENA 2: tensión doméstica sugerida, sin violencia gráfica =================
  else if(scene === 2){
    cctx.fillStyle='#221e1d';cctx.fillRect(0,0,W,H);cctx.fillStyle='#3a302a';cctx.fillRect(0,17,W,2);cctx.fillRect(0,floorY,W,H-floorY);
    cctx.fillStyle='#48382f';cctx.fillRect(W*.58,28,39,47);cctx.fillStyle='#271f1d';cctx.fillRect(W*.60,30,35,43);
    cctx.fillStyle='#9b7157';cctx.fillRect(W*.57,27,42,3);cctx.fillRect(W*.58,74,40,2);
    // La puerta cerrada y una luz que se apaga expresan tensión sin representar una agresión.
    const pulse=.45+Math.sin(t*.055)*.08;cctx.globalAlpha=pulse;cctx.fillStyle='#c98263';cctx.fillRect(W*.79,43,2,2);cctx.globalAlpha=1;
    cctx.fillStyle='#6b5b4d';cctx.fillRect(W*.83,33,18,17);cctx.fillStyle='#c2a66a';cctx.fillRect(W*.85,36,14,2);cctx.fillRect(W*.85,40,9,2);
    drawStoryNara(cctx,W*.29,floorY,'idle','miedo',2.25,t);
    drawStoryBrother(cctx,W*.43,floorY,'idle',t,1.65);
    cctx.fillStyle='#b49c69';cctx.fillRect(W*.30,floorY-18,11,8);cctx.fillStyle='#604f3e';cctx.fillRect(W*.31,floorY-16,8,1);
    cctx.fillStyle='#d9ccb2';cctx.font='5px Silkscreen';cctx.fillText('RESPIRAR JUNTOS',W*.57,90);
  }
  // ================= ESCENA 3: PRIMER PLANO de la cinta =================
  else if(scene === 3){
    // Primer plano escenificado: Nara aprieta PLAY y la cinta vuelve a girar.
    cctx.fillStyle='#292a2a';cctx.fillRect(W*.25,H*.24,W*.5,H*.52);
    cctx.fillStyle='#17191c';cctx.fillRect(W*.28,H*.28,W*.44,H*.40);
    cctx.strokeStyle='#aa9673';cctx.lineWidth=2;cctx.strokeRect(W*.28,H*.28,W*.44,H*.40);
    if(typeof FRAG_MAP_A !== 'undefined'){
      const map = Math.floor(t*0.1) % 2 === 0 ? FRAG_MAP_A : FRAG_MAP_B;
      const S = 4.5;   // la cinta se lee como un objeto, no como un icono flotante
      const cx = W/2, cy = H/2 - 4;
      const w = map[0].length, hgt = map.length;
      for(let y=0;y<hgt;y++){
        for(let x=0;x<map[y].length;x++){
          const c = FRAG_COLORS[map[y][x]];
          if(!c) continue;
          cctx.fillStyle = c;
          cctx.fillRect(cx - w*S/2 + x*S, cy - hgt*S/2 + y*S, S, S);
        }
      }
    }
    // Botones, toma de auriculares y dedo que baja en el pulso de la escena.
    cctx.fillStyle='#b49c69';cctx.fillRect(W*.36,H*.60,10,5);cctx.fillRect(W*.41,H*.60,10,5);
    cctx.fillStyle='#bd8067';cctx.fillRect(W*.36,H*.60,10,Math.floor(t/20)%2?2:5);
    cctx.fillStyle='#c9906a';cctx.fillRect(W*.68,H*.58+Math.sin(t*.06)*2,7,9);
    // Partículas ascendentes (la cinta “respira”)
    for(let i=0;i<8;i++){
      const p = (t*0.02 + i*0.25) % 1;
      cctx.globalAlpha = (1-p)*0.4;
      cctx.fillStyle = '#c2a66a';
      cctx.fillRect(W*0.5 + Math.sin(i*2.1)*36, H*0.5 - p*60, 2, 2);
    }
    cctx.globalAlpha = 1;
  }
  // ================= ESCENA 4: la estación SE ENCIENDE =================
  else if(scene === 4){
    drawStoryPlatform(cctx, W, floorY, true);
    // Faroles encendiéndose uno a uno
    const litCount = Math.min(4, Math.floor(t*0.08));
    for(let i=0;i<4;i++){
      drawStoryLamp(cctx, 30 + i*(W-60)/3, floorY, i < litCount);
    }
    // Rieles brillando
    cctx.strokeStyle = 'rgba(244,200,66,0.5)';
    cctx.lineWidth = 1;
    cctx.beginPath();
    cctx.moveTo(0, H-8); cctx.lineTo(W, H-8); cctx.stroke();
    // Vapor/partículas ascendentes del andén
    for(let i=0;i<14;i++){
      const p = (t*0.012 + i*0.07) % 1;
      cctx.globalAlpha = (1-p)*0.5;
      cctx.fillStyle = '#e8ddc4';
      cctx.fillRect((i*23)%W, H-20 - p*70, 2, 2);
    }
    cctx.globalAlpha = 1;
    drawStoryNara(cctx, W*0.30, floorY, 'lookup', 'neutral', 3, t);
    // La llegada del tren mueve polvo y enciende el panel de destino.
    drawStoryArrivalTrain(cctx,W,H,t);
  }
  // ================= ESCENA 5: aparece el ??? (estática) =================
  else if(scene === 5){
    drawStoryPlatform(cctx, W, floorY, true);
    drawStoryLamp(cctx, 40, floorY, true);
    // La figura ??? — silueta de ESTÁTICA en el fondo (nuevo diseño)
    drawMysteryFigure(cctx, W*0.68, floorY, 2.4, t);
    drawStoryNara(cctx, W*0.30, floorY, 'lookup', 'neutral', 3, t);
    cctx.fillStyle='#d2c6aa';cctx.fillRect(W*.42,floorY-19,25,16);
    cctx.fillStyle='#755b4c';cctx.fillRect(W*.45,floorY-15,18,1);cctx.fillRect(W*.45,floorY-11,14,1);
  }
  // ================= ESCENA 6: las cuatro emociones giran =================
  else if(scene === 6){
    drawStoryPlatform(cctx, W, floorY, true);
    // 4 orbes de color orbitando el centro
    const cols = ['#d2492a', '#3a7ca5', '#6b5b95', '#7fa650'];
    for(let i=0;i<4;i++){
      const a = t*0.03 + i*(Math.PI/2);
      const ox = W/2 + Math.cos(a)*54, oy = H/2 + Math.sin(a)*22 - 6;
      cctx.fillStyle = cols[i];
      cctx.globalAlpha = 0.85;
      cctx.beginPath(); cctx.arc(ox, oy, 7, 0, Math.PI*2); cctx.fill();
      cctx.globalAlpha = 0.25;
      cctx.beginPath(); cctx.arc(ox, oy, 13, 0, Math.PI*2); cctx.fill();
      cctx.globalAlpha = 1;
      // Rastro
      cctx.globalAlpha = 0.3;
      cctx.fillStyle = cols[i];
      cctx.beginPath(); cctx.arc(W/2 + Math.cos(a-0.25)*54, H/2 + Math.sin(a-0.25)*22 - 6, 4, 0, Math.PI*2); cctx.fill();
      cctx.globalAlpha = 1;
    }
  }
  // ================= ESCENA 7: mapa de las 4 estaciones =================
  else if(scene === 7){
    drawStoryPlatform(cctx, W, floorY, true);
    // Línea de riel cruzando el centro
    cctx.strokeStyle = '#4a4560';
    cctx.lineWidth = 2;
    cctx.beginPath();
    cctx.moveTo(W*0.12, H*0.45); cctx.lineTo(W*0.88, H*0.45); cctx.stroke();
    // 4 estaciones (círculos) con su color
    const cols = ['#d2492a', '#3a7ca5', '#6b5b95', '#7fa650'];
    for(let i=0;i<4;i++){
      const x = W*0.2 + i*(W*0.6/3);
      cctx.fillStyle = cols[i];
      cctx.beginPath(); cctx.arc(x, H*0.45, 8, 0, Math.PI*2); cctx.fill();
      // Pulso del andén
      cctx.globalAlpha = 0.25 + Math.sin(t*0.1 + i)*0.15;
      cctx.beginPath(); cctx.arc(x, H*0.45, 14, 0, Math.PI*2); cctx.fill();
      cctx.globalAlpha = 1;
      // Tren (punto que viaja entre estaciones)
      const seg = Math.floor(t*0.02) % 3;
      const prog = (t*0.02) % 1;
      if(i === seg+1){
        cctx.fillStyle = '#c2a66a';
        cctx.fillRect(x - 14 + (1-prog)*((W*0.6/3)), H*0.45 - 2, 6, 4);
      }
    }
  }
  // ================= ESCENAS 8-11: vistas por MUNDO =================
  else if(scene >= 8 && scene <= 11){
    const worldIdx = scene - 8;   // 0..3
    const palettes = [
      { sky:'#1c1210', ground:'#3a2418', accent:'#d2492a', label:'IRA' },   // M1 ira
      { sky:'#0e1a20', ground:'#1a3038', accent:'#3a7ca5', label:'CALMA' }, // M2 calma
      { sky:'#120e1e', ground:'#241a38', accent:'#6b5b95', label:'MIEDO' }, // M3 miedo
      { sky:'#1a2010', ground:'#2e3a1a', accent:'#7fa650', label:'ALEGRÍA' }, // M4 alegria
    ];
    const P = palettes[worldIdx];
    // Cielo del mundo
    cctx.fillStyle=P.sky;cctx.fillRect(0,0,W,H);
    // Parallax de fondo (colinas/plataformas lejanas)
    cctx.fillStyle = P.ground;
    for(let i=0;i<5;i++){
      const px = ((i*90 - t*0.4) % (W+90)) - 45;
      cctx.fillRect(px, H-38 + Math.sin(i*1.3)*8, 60, 40);
    }
    // Suelo
    cctx.fillStyle = P.ground;
    cctx.fillRect(0, floorY, W, 18);
    cctx.fillStyle = P.accent;
    cctx.globalAlpha = 0.5;
    cctx.fillRect(0, floorY, W, 2);
    cctx.globalAlpha = 1;
    // Efecto propio del mundo
    if(worldIdx === 0){ // IRA: brasas subiendo
      for(let i=0;i<10;i++){
        const p = (t*0.02 + i*0.1) % 1;
        cctx.globalAlpha = (1-p)*0.6;
        cctx.fillStyle = P.accent;
        cctx.fillRect((i*37 + t*0.5)%W, H - p*H, 2, 2);
      }
      cctx.globalAlpha = 1;
    } else if(worldIdx === 1){ // CALMA: ondas de agua
      cctx.strokeStyle = 'rgba(58,124,165,0.4)';
      for(let i=0;i<3;i++){
        cctx.beginPath();
        const y = H*0.6 + i*12;
        for(let x=0;x<=W;x+=8){
          cctx.lineTo(x, y + Math.sin(x*0.06 + t*0.05 + i)*3);
        }
        cctx.stroke();
      }
    } else if(worldIdx === 2){ // MIEDO: relámpagos
      if(Math.sin(t*0.13) > 0.96){
        cctx.strokeStyle = 'rgba(180,170,220,0.8)';
        cctx.beginPath();
        let lx = W*0.6, ly = 0;
        cctx.moveTo(lx, ly);
        while(ly < H*0.5){ ly += 14; lx += (Math.sin(ly)*10); cctx.lineTo(lx, ly); }
        cctx.stroke();
      }
      // Plataformas ocultas parpadeando
      for(let i=0;i<4;i++){
        cctx.globalAlpha = Math.abs(Math.sin(t*0.07 + i*1.2))*0.5;
        cctx.fillStyle = P.accent;
        cctx.fillRect(20 + i*72, H*0.5, 24, 4);
      }
      cctx.globalAlpha = 1;
    } else { // ALEGRÍA: viento
      cctx.strokeStyle = 'rgba(127,166,80,0.4)';
      for(let i=0;i<4;i++){
        cctx.beginPath();
        const y = 30 + i*24;
        for(let x=0;x<=60;x+=6){
          cctx.lineTo((x + t*1.5 + i*60) % W, y + Math.sin(x*0.2 + t*0.1)*3);
        }
        cctx.stroke();
      }
    }
    // Nara corriendo por el mundo (parallax con el fondo)
    drawStoryNara(cctx, W*0.32, floorY, 'run', ['ira','calma','miedo','alegria'][worldIdx], 3, t);
  }
  // ================= ESCENA 12: la noche de lluvia y el cuarto =================
  else if(scene === 12){
    cctx.fillStyle='#141821';cctx.fillRect(0,0,W,H);
    drawStoryPlatform(cctx, W, floorY, false);
    // Ventana con lluvia diagonal y destello tenue de calle
    cctx.fillStyle='#1c252c';cctx.fillRect(W*0.58,18,74,58);
    cctx.strokeStyle='#4e595e';cctx.lineWidth=2;cctx.strokeRect(W*0.58,18,74,58);
    cctx.fillStyle='#89a3a8';cctx.globalAlpha=0.35;
    for(let i=0;i<10;i++){
      const rx=W*0.59+((i*11+t*0.9)%68), ry=20+((i*13+t*1.6)%52);
      cctx.fillRect(rx,ry,1,5);
    }
    cctx.globalAlpha=1;
    // Monitor o lámpara nocturna discreta en la mesita
    cctx.fillStyle='#2a3036';cctx.fillRect(W*0.20,floorY-22,28,22);
    const beatPulse=Math.sin(t*0.14)>0.65;
    cctx.fillStyle=beatPulse?'#b49c69':'#638f83';
    cctx.fillRect(W*0.22,floorY-18,22,8);
    drawStoryNara(cctx, W*0.42, floorY, 'lookup', 'miedo', 2.6, t);
  }
  // ================= ESCENA 13: mirar el andén de frente =================
  else if(scene === 13){
    cctx.fillStyle='#13161f';cctx.fillRect(0,0,W,H);
    drawStoryPlatform(cctx, W, floorY, true);
    drawStoryStationArch(cctx, W*0.72, floorY, t);
    // Cuatro brasas de emoción convergen suavemente hacia Nara
    const cols=['#bd775d','#638f83','#857a99','#b89e61'];
    for(let i=0;i<4;i++){
      const a=t*0.025 + i*Math.PI/2;
      cctx.fillStyle=cols[i];cctx.globalAlpha=0.75;
      cctx.fillRect(W*0.34+Math.cos(a)*26, floorY-30+Math.sin(a)*12, 4, 4);
    }
    cctx.globalAlpha=1;
    drawStoryNara(cctx, W*0.34, floorY, 'interact', 'calma', 2.8, t);
  }
  // ================= ESCENA 14: comienzo en marcha =================
  else {
    drawStoryPlatform(cctx, W, floorY, true);
    drawStoryStationArch(cctx, W*0.75, floorY, t);
    drawStoryNara(cctx, W*0.35, floorY, 'victory', 'alegria', 3, t);
    drawStoryBrother(cctx,W*.53,floorY,'interact',t,2.6);
    for(let i=0;i<4;i++){
      const p = (t*0.01 + i*0.25) % 1;
      cctx.globalAlpha = (1-p)*0.7;
      cctx.fillStyle = '#c2a66a';
      const fx = W*0.45 + p*W*0.25;
      const fy = H*0.5 - Math.sin(p*Math.PI)*30;
      cctx.fillRect(fx, fy, 6, 5);
      cctx.fillStyle = '#2a1a10';
      cctx.fillRect(fx+2, fy+2, 2, 1);
    }
    cctx.globalAlpha = 1;
  }

  cctx.restore();
  // ---- Etiqueta de escena (esquina sup-izq, pequeña) ----
  const key = line.speaker + ':' + line.text.slice(0, 18);
  let shot = STORY_ANIMS[key];
  if(!shot){
    for(const k in STORY_ANIMS){
      const [sp, pre] = k.split(':');
      if(sp === line.speaker && line.text.indexOf(pre) === 0){ shot = STORY_ANIMS[k]; break; }
    }
  }
  if(shot && shot.label){
    cctx.fillStyle = 'rgba(232, 221, 196, 0.8)';
    cctx.font = '9px "Silkscreen",monospace';
    cctx.textAlign = 'center';
    cctx.fillText('· ' + shot.label.toUpperCase() + ' ·', W/2, 12);
  }
  // Entrada y salida de cada viñeta con cortinilla breve: mantiene la
  // continuidad visual entre capítulos y evita que las imágenes parezcan
  // láminas estáticas que se sustituyen de golpe.
  const transition=Math.max(0,1-Math.max(0,(Game.time-_storySceneStartedAt)-18)/16);
  if(transition>0){
    cctx.save();cctx.globalAlpha=transition*.9;cctx.fillStyle='#090c11';
    const edge=Math.ceil(20*transition);
    cctx.fillRect(0,0,W,edge);cctx.fillRect(0,H-edge,W,edge);
    cctx.fillStyle='#b49c69';cctx.fillRect(0,edge,W,1);cctx.fillRect(0,H-edge-1,W,1);
    cctx.restore();
  }
}

function drawStoryBrother(cctx,x,footY,anim,t,scale=2){
  if(typeof drawShadowBrother!=='function')return;
  const brotherAnim=anim==='walk'?'walk':(anim==='vanish'?'vanish':'idle');
  drawShadowBrother(cctx,x-9*scale,footY-30*scale,brotherAnim,t,-1,1,scale,null);
}

function drawStoryArrivalTrain(cctx,W,H,t){
  const x=((t*1.8)%(W+120))-120,y=H*.62;
  cctx.fillStyle='#34383a';cctx.fillRect(x,y,112,23);
  cctx.fillStyle='#73664e';cctx.fillRect(x,y,112,3);
  for(let i=0;i<3;i++){cctx.fillStyle='#c1ad7d';cctx.fillRect(x+12+i*30,y+6,18,9);cctx.fillStyle='#202b30';cctx.fillRect(x+15+i*30,y+8,12,5);}
  cctx.fillStyle='#26282a';cctx.fillRect(x+10,y+21,8,4);cctx.fillRect(x+91,y+21,8,4);
  cctx.fillStyle='#8b8270';for(let i=0;i<4;i++)cctx.fillRect(x-8-i*8,y+18-(i%2)*3,4,2);
}

// ---- Helpers de escena del prólogo (v11) ----
// Suelo del andén con borde y riel
function drawStoryPlatform(cctx, W, y, lit){
  cctx.fillStyle = '#1c1e2a';
  cctx.fillRect(0, y, W, 18);
  cctx.fillStyle = lit ? '#3d4256' : '#262937';
  cctx.fillRect(0, y, W, 2);
  cctx.fillStyle = '#34374a';
  cctx.fillRect(0, y+10, W, 2);
  // Traviesas
  cctx.fillStyle = '#262937';
  for(let x=4; x<W; x+=22) cctx.fillRect(x, y+11, 8, 5);
}

// Farol del andén (encendido o apagado)
function drawStoryLamp(cctx, x, floorY, lit){
  cctx.fillStyle = '#5a4a3a';
  cctx.fillRect(x-1, floorY-46, 3, 46);
  cctx.fillStyle = '#3a2f26';
  cctx.fillRect(x-4, floorY-50, 9, 5);
  cctx.fillStyle = lit ? '#c2a66a' : '#3a3430';
  cctx.fillRect(x-2, floorY-46, 5, 5);
  if(lit){
    cctx.globalAlpha=0.14;cctx.fillStyle='#d5aa69';
    cctx.fillRect(x-22, floorY-66, 44, 44);
    cctx.globalAlpha=1;
  }
}

// Nara en escena (wrapper de drawNara con anclaje a pies)
function drawStoryNara(cctx, x, footY, anim, emotion, scale, t){
  if(typeof drawNara !== 'function' || typeof NARA_HITBOX_H === 'undefined') return;
  const hitH = NARA_HITBOX_H * scale;
  const hitW = (typeof NARA_HITBOX_W !== 'undefined' ? NARA_HITBOX_W : 18) * scale;
  drawNara(cctx, x - hitW/2, footY - hitH, anim, t, emotion, 1, 1, scale, Game.accessory, null);
}

// Partículas del cielo (nieve/ceniza)
function drawStorySkyParticles(cctx, W, H, t){
  for(let i=0;i<20;i++){
    const p = (t*0.003 + i*0.05) % 1;
    cctx.globalAlpha = 0.3;
    cctx.fillStyle = i%3===0 ? 'rgba(180,154,100,.28)' : 'rgba(184,180,163,.28)';
    cctx.fillRect((i*61 + Math.sin(t*0.02 + i)*10) % W, p*H, 1, 2);
  }
  cctx.globalAlpha = 1;
}

// Arco de estación al fondo (para la escena final)
function drawStoryStationArch(cctx, x, floorY, t){
  const lit = 0.5 + Math.sin(t*0.08)*0.3;
  cctx.fillStyle = '#2a2438';
  cctx.fillRect(x-26, floorY-54, 52, 54);
  cctx.fillStyle = '#3a3450';
  cctx.fillRect(x-26, floorY-54, 52, 3);
  // Ventanera iluminándose
  for(let i=0;i<4;i++){
    cctx.globalAlpha = lit * (i+1)/4;
    cctx.fillStyle = '#c2a66a';
    cctx.fillRect(x-20 + i*11, floorY-46, 8, 10);
  }
  cctx.globalAlpha = 1;
  // Cartel “ANDÉN CERO”
  cctx.fillStyle = '#14151d';
  cctx.fillRect(x-18, floorY-62, 36, 7);
  cctx.strokeStyle = 'rgba(244,200,66,' + (0.4+lit*0.3) + ')';
  cctx.strokeRect(x-18, floorY-62, 36, 7);
  cctx.fillStyle = 'rgba(244,200,66,' + (0.6+lit*0.3) + ')';
  cctx.font = '5px Silkscreen';
  cctx.textAlign = 'center';
  cctx.fillText('ANDEN 0', x, floorY-57);
}

// ================= LA FIGURA «???» (nuevo diseño v11) =================
// Silueta hecha de ESTÁTICA: bandas horizontales con jitter, borde
// disuelto en píxeles sueltos y dos ojos pálidos que parpadean.
// Misterio DELIBERADO: nunca se ve su cara; solo ruido.
function drawMysteryFigure(cctx, x, footY, scale, t){
  const bodyW = 22*scale, bodyH = 46*scale;
  const bx = x - bodyW/2, by = footY - bodyH;
  // Bandas de estática (10-14 franjas con jitter determinista)
  const bands = 12;
  for(let i=0;i<bands;i++){
    const byy = by + (i/bands)*bodyH;
    const jx = Math.sin(t*0.3 + i*3.7)*2*scale;
    const wobble = Math.sin(t*0.17 + i*1.3)*3*scale;
    cctx.globalAlpha = 0.5 + Math.sin(t*0.4 + i*2.1)*0.25;
    cctx.fillStyle = i%3 === 0 ? '#3a2a4a' : '#241a30';
    cctx.fillRect(bx + jx, byy, bodyW + wobble, bodyH/bands + 1);
  }
  // Píxeles disueltos en el borde (estática que se escapa)
  for(let i=0;i<16;i++){
    const a = i*2.399;
    const r = bodyW/2 + Math.sin(t*0.2 + i)*4;
    cctx.globalAlpha = 0.25 + Math.sin(t*0.5 + i*1.7)*0.2;
    cctx.fillStyle = '#6b5b95';
    cctx.fillRect(x + Math.cos(a)*r, by + (i/16)*bodyH, 2, 2);
  }
  // Ojos: dos líneas pálidas que PARPADEAN (determinista)
  const blink = Math.sin(t*0.12) > -0.85 ? 1 : 0.1;
  cctx.globalAlpha = blink;
  cctx.fillStyle = '#e8ddc4';
  cctx.fillRect(bx + bodyW*0.28, by + bodyH*0.18, bodyW*0.14, 2);
  cctx.fillRect(bx + bodyW*0.58, by + bodyH*0.18, bodyW*0.14, 2);
  cctx.globalAlpha = 1;
  // Halo de estática (tenue)
  cctx.globalAlpha = 0.10 + Math.sin(t*0.07)*0.05;
  cctx.fillStyle = '#6b5b95';
  cctx.beginPath(); cctx.ellipse(x, footY - bodyH/2, bodyW*1.4, bodyH*0.7, 0, 0, Math.PI*2); cctx.fill();
  cctx.globalAlpha = 1;
}
