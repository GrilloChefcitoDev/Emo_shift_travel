/* ============================================================
   EMO-SHIFT TRAVEL v11 — MÓDULO 34: INTROS DE JEFES
   ------------------------------------------------------------
   Cinemática breve ANTES de cada jefe, dentro del marco del
   juego. NO toca las mecánicas (10_boss.js intacto).

   Cada intro: fade-in → escena con silueta del jefe → título
   grande + subtítulo → diálogo sincronizado → fade-out.
   Es skippable (ESPACIO/ENTER/ESC). Se muestra 1 vez por
   nivel (Game.bossIntroSeen[levelKey]).
   ============================================================ */
"use strict";

const BOSS_INTROS = {
  menor: {
    title: 'ECO MENOR',
    subtitle: 'El silencio que aprendiste a guardar',
    bg: '#0c1018',
    accent: '#8e7cae',
    lines: [
      {speaker:'ECO MENOR', text:'Cuando la casa se llenaba de gritos, callar parecía la única manera de sobrevivir.'},
      {speaker:'NARA',      text:'Me acostumbré a hacerme pequeña para no estorbar. Pero aquí eso ya no me protege.'},
      {speaker:'ECO MENOR', text:'Si quieres seguir buscando quién eres, primero tendrás que romper este silencio.'},
    ],
    duration: 400,
  },
  guardian: {
    title: 'GUARDIÁN DEL SILENCIO',
    subtitle: 'El peso que nunca debiste cargar sola',
    bg: '#15110e',
    accent: '#b5573a',
    lines: [
      {speaker:'GUARDIÁN', text:'Prometiste no molestar a nadie. Prometiste aguantar sin pedir ayuda.'},
      {speaker:'NARA',     text:'Era solo una niña. No me tocaba arreglar los problemas de los adultos ni culparme por ellos.'},
      {speaker:'GUARDIÁN', text:'Entonces demuestra que puedes mantener la calma sin dejarte aplastar.'},
    ],
    duration: 380,
  },
  espejo: {
    title: 'ESPEJO ROTO',
    subtitle: 'El miedo también inventa culpas',
    bg: '#0a141a',
    accent: '#9e84d6',
    lines: [
      {speaker:'ESPEJO ROTO', text:'Mírate: la tarde del aviso del hospital, las puertas cerradas, el silencio. ¿Seguro que no pudiste evitarlo?'},
      {speaker:'NARA',        text:'La crisis de Tomás no fue mi culpa ni es un castigo. Me da miedo entrar a esa habitación, pero no voy a creer esa mentira.'},
      {speaker:'ESPEJO ROTO', text:'Veamos si distingues tus recuerdos reales de las sombras que inventa el miedo.'},
    ],
    duration: 400,
  },
  final: {
    title: 'LA VOZ ORIGINAL',
    subtitle: 'La frontera entre callar y volver',
    bg: '#1a0a14',
    accent: '#e0b868',
    lines: [
      {speaker:'LA VOZ', text:'Aquí nada exige responder. Si regresas afuera, volverán la sala de espera, las preguntas sin respuesta y el peso del pasado.'},
      {speaker:'NARA',   text:'Pero afuera también está Tomás, nuestra música y el derecho de decir lo que siento con mi propia voz.'},
      {speaker:'LA VOZ', text:'Entonces enfrenta tus cuatro emociones juntas… y demuestra que puedes decidir por ti misma.'},
    ],
    duration: 460,
  },
};

let _bossIntroActive = false;
let _bossIntroT = 0;
let _bossIntroData = null;
let _bossIntroLevelKey = null;
let _bossIntroShort = false;

function startBossIntro(){
  if(!Game.currentLevel || !Game.currentLevel.isBoss) return;
  if(_bossIntroActive) return;
  const bt = Game.currentLevel.bossType || 'menor';
  const data = BOSS_INTROS[bt];
  if(!data) return;
  const lk = Game.levelKey;
  const alreadySeen = !!(Game.bossIntroSeen && Game.bossIntroSeen[lk]);
  _bossIntroActive = true;
  _bossIntroT = 0;
  _bossIntroShort = alreadySeen;
  _bossIntroLevelKey = lk;
  if(alreadySeen){
    // Versión corta de reintento (~1.45s): título + postura del jefe sin repetir diálogo largo
    _bossIntroData = { ...data, lineFrames: [], lines: [], duration: 86 };
  } else {
    const spd = (Game.settings && Game.settings.textSpeed) || 'normal';
    const spdMul = spd === 'slow' ? 1.3 : (spd === 'fast' ? 0.72 : 1);
    const lineFrames = data.lines.map(line => Math.max(115, Math.min(270, Math.round((44 + line.text.split(/\s+/).length * 16) * spdMul))));
    _bossIntroData = { ...data, lineFrames, duration: 76 + lineFrames.reduce((sum, n) => sum + n, 0) };
  }
  Game._prevState = Game.state;
  Game.state = 'bossIntro';
  if(typeof clearToasts === 'function') clearToasts();
  if(typeof CinematicDirector !== 'undefined') CinematicDirector.regionBanner = null;
  Audio.sfx('bossArrival');
}

function isBossIntroActive(){ return _bossIntroActive; }

function updateBossIntro(){
  if(!_bossIntroActive) return;
  if(typeof CinematicDirector !== 'undefined' && CinematicDirector.isPausedByFocus()) return;
  _bossIntroT++;
  if(_bossIntroT >= _bossIntroData.duration) finishBossIntro();
}

function finishBossIntro(){
  if(!_bossIntroActive) return;
  _bossIntroActive = false;
  _bossIntroShort = false;
  if(!Game.bossIntroSeen) Game.bossIntroSeen = {};
  Game.bossIntroSeen[_bossIntroLevelKey] = true;
  saveGame();
  Game.state = Game._prevState || 'playing';
  _bossIntroData = null;
}

function skipBossIntro(){
  if(!_bossIntroActive) return;
  finishBossIntro();
  Audio.sfx('menu');
}

function advanceBossIntro(){
  if(!_bossIntroActive || !_bossIntroData) return;
  if(_bossIntroShort){ finishBossIntro(); Audio.sfx('menu'); return; }
  const d = _bossIntroData;
  const textStart = 46;
  if(_bossIntroT < textStart){
    _bossIntroT = textStart;
    Audio.sfx('menu');
    return;
  }
  let elapsed = _bossIntroT - textStart;
  let lineIdx = 0;
  let lineStartT = textStart;
  while(lineIdx < d.lineFrames.length && elapsed >= d.lineFrames[lineIdx]){
    elapsed -= d.lineFrames[lineIdx];
    lineStartT += d.lineFrames[lineIdx];
    lineIdx++;
  }
  if(lineIdx >= d.lines.length){
    finishBossIntro();
    Audio.sfx('menu');
    return;
  }
  const line = d.lines[lineIdx];
  const revealed = Math.floor(elapsed * 1.45);
  if(revealed < line.text.length){
    // Primer toque completa la línea actual
    _bossIntroT = lineStartT + Math.ceil(line.text.length / 1.45) + 4;
    Audio.sfx('menu');
  } else if(lineIdx + 1 < d.lines.length){
    // Segundo toque salta a la siguiente línea
    _bossIntroT = lineStartT + d.lineFrames[lineIdx] + 2;
    Audio.sfx('menu');
  } else {
    finishBossIntro();
    Audio.sfx('menu');
  }
}

// Render del overlay de intro (encima del mundo).
function drawBossIntro(c2, VW, VH){
  if(!_bossIntroActive || !_bossIntroData) return;
  const d = _bossIntroData;
  const t = _bossIntroT;
  const total = d.duration;
  const fadeFrames = 26;
  const textStart = fadeFrames + 16;
  let sceneElapsed=t-textStart,sceneLineIdx=0;
  while(sceneLineIdx<d.lineFrames.length&&sceneElapsed>=d.lineFrames[sceneLineIdx]){sceneElapsed-=d.lineFrames[sceneLineIdx];sceneLineIdx++;}
  const sceneLine=d.lines[Math.min(sceneLineIdx,d.lines.length-1)];
  const beatProgress=d.lineFrames[Math.min(sceneLineIdx,d.lineFrames.length-1)]
    ? Math.max(0,Math.min(1,sceneElapsed/d.lineFrames[Math.min(sceneLineIdx,d.lineFrames.length-1)])) : 0;
  let alpha = 1;
  if(t < fadeFrames) alpha = t / fadeFrames;
  else if(t > total - fadeFrames) alpha = Math.max(0, (total - t) / fadeFrames);

  c2.save();
  // Cada jefe aparece en el lugar emocional que representa; el plano y el
  // utilero sustituyen el fondo de estación repetido.
  c2.globalAlpha = alpha * 0.90;
  c2.fillStyle = d.bg;
  c2.fillRect(0, 0, VW, VH);
  const cx = VW/2, floorY=VH*.72;
  c2.globalAlpha=alpha;
  c2.fillStyle='#151b20';c2.fillRect(0,0,VW,floorY);
  const type=(Game.currentLevel&&Game.currentLevel.bossType)||'menor';
  if(type==='espejo'){
    c2.fillStyle='#273239';c2.fillRect(VW*.08,VH*.12,VW*.84,VH*.43);
    for(let i=0;i<5;i++){
      const x=VW*(.11+i*.16);c2.fillStyle='#121a20';c2.fillRect(x,VH*.16,VW*.13,VH*.35);
      c2.fillStyle=i%2?'#43545a':'#33444b';c2.fillRect(x+5,VH*.16+5,VW*.13-10,VH*.35-10);
      c2.fillStyle='#a59b84';c2.fillRect(x+VW*.065,VH*.16+5,2,VH*.35-10);
    }
    const glint=(t*1.3)%(VW*.72);c2.fillStyle='#d1c19e';c2.fillRect(VW*.14+glint,VH*.29,5,2);
    for(let i=0;i<4;i++){const x=VW*(.16+i*.18),shift=Math.sin(t*.045-i*.8)*3;c2.fillStyle='#718078';c2.globalAlpha=alpha*.44;c2.fillRect(x+shift,VH*.49,18,2);}
    c2.globalAlpha=alpha;
  } else if(type==='guardian'){
    c2.fillStyle='#342d29';c2.fillRect(0,VH*.17,VW,VH*.39);
    for(let i=0;i<8;i++){
      const x=i*VW/7;c2.fillStyle=i%2?'#51443a':'#433a35';c2.fillRect(x,VH*.16,12,VH*.42);
      c2.fillStyle='#8a7354';c2.fillRect(x+4,VH*.24,3,VH*.20);
    }
    c2.fillStyle='#73634c';c2.fillRect(VW*.15,VH*.48,VW*.70,4);
    for(let i=0;i<6;i++){const dx=VW*(.2+i*.12);c2.fillStyle='#9b8061';c2.fillRect(dx,VH*.53+Math.sin(t*.03+i)*2,3,8);}
    c2.strokeStyle='#8a7354';c2.lineWidth=2;c2.beginPath();c2.moveTo(VW*.78,0);c2.lineTo(VW*(.78+Math.sin(t*.018)*.018),VH*.20);c2.stroke();
    c2.fillStyle='#c1a77a';c2.fillRect(VW*(.77+Math.sin(t*.018)*.018),VH*.19,13,7);
  } else if(type==='final'){
    c2.fillStyle='#26272b';c2.fillRect(0,VH*.12,VW,VH*.48);
    for(let i=0;i<4;i++){
      const x=VW*(.13+i*.21);c2.fillStyle='#171e22';c2.fillRect(x,VH*.19,VW*.15,VH*.37);
      c2.fillStyle='#46504c';c2.fillRect(x+5,VH*.24,VW*.15-10,VH*.27);
    }
    c2.fillStyle='#b49a64';c2.fillRect(VW*.76,VH*.27,3,22);c2.fillRect(VW*.74,VH*.29,7,3);
    const lights=Math.min(4,Math.floor(Math.max(0,t-textStart)/22));
    for(let i=0;i<lights;i++){c2.fillStyle='#b49a64';c2.globalAlpha=alpha*.7;c2.fillRect(VW*(.15+i*.21)+8,VH*.48,10,3);}
    c2.globalAlpha=alpha;
  } else {
    c2.fillStyle='#26343a';c2.fillRect(0,0,VW,VH*.56);
    for(let i=0;i<5;i++){
      const x=VW*(.10+i*.17);c2.fillStyle='#172328';c2.fillRect(x,VH*.13,VW*.14,VH*.32);
      c2.fillStyle=i%2?'#44534e':'#3b4b50';c2.fillRect(x+4,VH*.13+4,VW*.14-8,VH*.32-8);
    }
    const trainX=((t*1.5)%(VW+VW*.3))-VW*.3;
    c2.fillStyle='#2c3539';c2.fillRect(trainX,VH*.31,VW*.25,VH*.13);
    c2.fillStyle='#a69774';c2.fillRect(trainX,VH*.31,VW*.25,3);
    for(let i=0;i<3;i++){c2.fillStyle='#b5a67f';c2.fillRect(trainX+VW*.02+i*VW*.075,VH*.34,VW*.05,VH*.06);}
  }
  c2.fillStyle='#303034';c2.fillRect(0,floorY,VW,VH-floorY);
  c2.fillStyle=d.accent;c2.fillRect(0,floorY,VW,3);
  c2.fillStyle='#46413b';for(let x=0;x<VW;x+=64)c2.fillRect(x,floorY+VH*.13,30,8);
  c2.fillStyle='#191f22';c2.fillRect(VW*.10,VH*.21,92,30);
  c2.fillStyle='#d6c8ac';c2.font='12px Silkscreen';c2.textAlign='left';c2.fillText('ANDÉN 0  ·  PRÓXIMO TREN',VW*.10+8,VH*.21+19);
  c2.fillStyle='#332c27';c2.fillRect(VW*.11,floorY-48,VW*.17,8);c2.fillRect(VW*.12,floorY-40,8,38);c2.fillRect(VW*.26,floorY-40,8,38);
  const tapeX=VW*.43,tapeY=floorY-62;
  c2.fillStyle='#51483b';c2.fillRect(VW*.40,floorY-10,VW*.20,10);
  c2.fillStyle='#2b2a2a';c2.fillRect(tapeX,tapeY,126,54);
  c2.strokeStyle='#b49c69';c2.lineWidth=2;c2.strokeRect(tapeX,tapeY,126,54);
  c2.fillStyle='#17191c';c2.fillRect(tapeX+8,tapeY+7,110,39);
  for(const side of [-1,1]){
    const rx=tapeX+63+side*25,ry=tapeY+26;
    c2.save();c2.translate(rx,ry);c2.rotate(t*.018*side);
    c2.fillStyle='#b5a184';c2.fillRect(-9,-2,18,4);c2.fillRect(-2,-9,4,18);
    c2.fillStyle='#d2c0a0';c2.fillRect(-3,-3,6,6);c2.restore();
  }
  c2.fillStyle='#bd8067';c2.fillRect(tapeX+54,tapeY+41,14,(Math.floor(t/20)%2)?5:2);
  c2.fillStyle='#d2c6aa';c2.fillRect(VW*.69,floorY-44,34,38);c2.fillStyle='#8d6451';c2.fillRect(VW*.70,floorY-35,22,2);c2.fillRect(VW*.70,floorY-27,18,2);
  c2.fillStyle='#9a7b5a';c2.fillRect(VW*.78,floorY-16,18,11);c2.fillStyle='#d0b995';c2.fillRect(VW*.78-2,floorY-19,22,3);

  // Versión corta de reintento: solo tarjeta dramática + postura del jefe sobre la arena real
  if(_bossIntroShort){
    const k = t / Math.max(1, total);
    const barH = Math.round(40 * Math.min(1, t / 14) * Math.min(1, (total - t) / 14));
    c2.save();
    c2.fillStyle = 'rgba(10, 14, 20, 0.56)';
    c2.fillRect(0, 0, VW, VH);
    c2.fillStyle = '#090c12';
    c2.fillRect(0, 0, VW, barH);
    c2.fillRect(0, VH - barH, VW, barH);
    c2.fillStyle = d.accent;
    c2.fillRect(0, barH, VW, 2);
    c2.fillRect(0, VH - barH - 2, VW, 2);
    const typeS = (Game.currentLevel && Game.currentLevel.bossType) || 'menor';
    const sprS = typeof BOSS_PX_SPRITES !== 'undefined' ? BOSS_PX_SPRITES.get(typeS, 'west', 0, 'ira', k > 0.35 ? 'prepare' : 'idle') : null;
    if(sprS){
      c2.imageSmoothingEnabled = false;
      const sh = 148, sw = 148;
      c2.drawImage(sprS, Math.round(VW * 0.72 - sw / 2), Math.round(VH * 0.54 - sh / 2), sw, sh);
    }
    c2.textAlign = 'center'; c2.textBaseline = 'middle';
    c2.font = 'bold 26px Silkscreen'; c2.fillStyle = '#090d10'; c2.fillText(d.title, VW/2 + 2, VH*0.44 + 2);
    c2.fillStyle = d.accent; c2.fillText(d.title, VW/2, VH*0.44);
    c2.font = '11px Silkscreen'; c2.fillStyle = '#e8ddc4'; c2.fillText(d.subtitle + '  ·  REINTENTO', VW/2, VH*0.52);
    c2.restore();
    return;
  }

  // Nara y el jefe ocupan el mismo plano; revelación diferenciada por jefe (silueta -> entrada -> pose).
  const revealK = Math.min(1, t / 36);
  const easeRev = revealK * revealK * (3 - 2 * revealK);
  const isNaraTurn = sceneLine && sceneLine.speaker === 'NARA';
  const naraX = VW*.30 + (isNaraTurn ? Math.sin(beatProgress*Math.PI)*10 : 0);
  const naraAnim = isNaraTurn ? 'talk' : (revealK < 1 ? 'lookup' : (beatProgress>.58 ? 'idle' : 'lookup'));
  const naraIntroFn = (typeof drawNaraCinematic === 'function') ? drawNaraCinematic : (typeof drawNara === 'function' ? drawNara : null);
  const naraIntroScale = 2.2;
  if(naraIntroFn) naraIntroFn(c2, naraX, floorY - 26 * naraIntroScale, naraAnim, t, 'ira', 1, alpha, naraIntroScale, Game.accessory, null);
  const bossMotion = revealK < 0.85 ? 'idle' : (sceneLineIdx === 2 && beatProgress > 0.45 ? 'attack' : (isNaraTurn ? 'idle' : 'prepare'));
  const introSprite=typeof BOSS_PX_SPRITES!=='undefined'
    ? BOSS_PX_SPRITES.get(type,'west',Math.floor(t*.08)%5,d.accent,bossMotion) : null;
  c2.globalAlpha=alpha;
  if(introSprite){
    c2.imageSmoothingEnabled = false;
    const sh=VH*.34,sw=sh*introSprite.width/introSprite.height;
    const targetX=sceneLineIdx===0?VW*.78:(sceneLineIdx===1?VW*.64:VW*.72);
    const approach=sceneLineIdx===1?Math.sin(beatProgress*Math.PI):Math.min(1,beatProgress*2);
    let bossX=VW*.78+(targetX-VW*.78)*approach;
    let bossY=floorY-sh;
    // Entrada física característica de cada jefe durante los primeros 36 ticks
    if(type==='guardian'){
      bossY = floorY - sh - (1 - easeRev) * 95;
      if(t === 34 && typeof Audio !== 'undefined') Audio.sfx('bossPhase');
    } else if(type==='menor'){
      bossY = floorY - sh - 18 - (1 - easeRev) * 42 + Math.round(Math.sin(t*0.09)*3);
    } else if(type==='espejo'){
      bossX += (1 - easeRev) * 40;
      c2.globalAlpha = alpha * (0.25 + 0.75 * easeRev);
    } else if(type==='final'){
      // 4 haces emocionales que se abren al revelarse La Voz Original
      if(revealK < 1){
        const rCols=['#d96b52','#70b8c4','#9e84d6','#e6c268'];
        for(let i=0;i<4;i++){
          c2.fillStyle=rCols[i]; c2.globalAlpha=alpha*(1-revealK)*0.45;
          c2.fillRect(Math.round(bossX - 42 + i*26), 0, 8, floorY);
        }
        c2.globalAlpha = alpha * (0.3 + 0.7 * easeRev);
      }
    }
    if(beatProgress>.68 && sceneLineIdx===0){
      c2.globalAlpha=alpha*(1-beatProgress)*.7;c2.strokeStyle=d.accent;c2.lineWidth=3;
      c2.beginPath();c2.moveTo(bossX-sw*.36,floorY-sh*.58);c2.lineTo(naraX+VW*.055,floorY-sh*.36);c2.stroke();
      c2.globalAlpha=alpha;
    }
    c2.drawImage(introSprite,Math.round(bossX-sw/2),Math.round(bossY),Math.round(sw),Math.round(sh));
  } else {
    const spriteKey={menor:'b_eco',guardian:'b_guardian',espejo:'b_espejo',final:'b_final'}[type];
    if(typeof SpriteEngine!=='undefined'&&SpriteEngine.drawWorldAnchored)
      SpriteEngine.drawWorldAnchored(c2,spriteKey,Math.floor(t*.1)%4,VW*.72,floorY,null,null,3.0);
  }
  c2.globalAlpha = alpha;

  c2.fillStyle='#51483b';c2.globalAlpha=alpha*.8;
  for(let x=VW*.31;x<VW*.78;x+=VW*.08){c2.fillRect(x,floorY+VH*.07,2,3);}
  c2.fillStyle=d.accent;c2.globalAlpha=alpha*.65;c2.fillRect(VW*.49,floorY+VH*.035,28,2);
  c2.globalAlpha=alpha;

  // Título + subtítulo con filete mineral
  c2.textAlign = 'center';
  c2.textBaseline = 'middle';
  const titleY = VH*0.20;
  c2.font = 'bold 26px Silkscreen';
  c2.fillStyle = '#090d10';
  c2.fillText(d.title, cx+2, titleY+2);
  c2.fillStyle = d.accent;
  c2.fillText(d.title, cx, titleY);
  c2.fillStyle = '#b89e61';
  c2.fillRect(cx - 84, titleY + 14, 168, 2);
  c2.font = '12px Silkscreen';
  c2.fillStyle = '#e8ddc4';
  c2.fillText(d.subtitle, cx, titleY + 28);

  // Diálogo sincronizado con máquina de escribir, emblema de hablante y pips de progreso
  const linesCount = d.lines.length;
  let elapsed=t-textStart,lineIdx=0;
  while(lineIdx<d.lineFrames.length&&elapsed>=d.lineFrames[lineIdx]){elapsed-=d.lineFrames[lineIdx];lineIdx++;}
  if(lineIdx >= 0 && lineIdx < linesCount && t >= textStart){
    const local=elapsed,lineDuration=d.lineFrames[lineIdx];
    const lineA=Math.min(1,local/8)*Math.min(1,(lineDuration-local)/8);
    const line = d.lines[lineIdx];
    const isNara = line.speaker === 'NARA';
    c2.globalAlpha = alpha * lineA;
    const boxX = VW*0.09, boxY = VH*0.77, boxW = VW*0.82, boxH = 90;
    c2.fillStyle = 'rgba(13,18,22,0.92)';
    c2.fillRect(boxX, boxY, boxW, boxH);
    c2.strokeStyle = isNara ? '#d2bd84' : d.accent;
    c2.lineWidth = 2;
    c2.strokeRect(boxX, boxY, boxW, boxH);
    c2.strokeStyle = 'rgba(255,255,255,0.08)';
    c2.lineWidth = 1;
    c2.strokeRect(boxX+3, boxY+3, boxW-6, boxH-6);

    // Retrato pixel-art 96x96 unificado del hablante a la izquierda
    const portX = boxX + 10, portY = boxY + 9, portS = 72;
    const pKey = (typeof UnifiedPortraits !== 'undefined')
      ? UnifiedPortraits.resolveKey(line.speaker, line.text)
      : null;
    const pImg = (pKey && typeof UnifiedPortraits !== 'undefined')
      ? UnifiedPortraits.getImage(pKey)
      : null;
    if(pImg){
      c2.imageSmoothingEnabled = false;
      c2.drawImage(pImg, portX, portY, portS, portS);
    } else {
      c2.fillStyle = '#1d272c';
      c2.fillRect(portX, portY, portS, portS);
      c2.strokeStyle = isNara ? '#d2bd84' : d.accent;
      c2.strokeRect(portX, portY, portS, portS);
    }
    const textLeft = portX + portS + 14;

    c2.textAlign = 'left';
    c2.textBaseline = 'middle';
    c2.font = 'bold 13px Silkscreen';
    c2.fillStyle = isNara ? '#d2bd84' : d.accent;
    c2.fillText(line.speaker, textLeft, boxY + 21);

    // Pips de progreso arriba a la derecha del cuadro
    for(let p=0;p<linesCount;p++){
      const px = boxX + boxW - 18 - (linesCount - 1 - p)*14;
      c2.fillStyle = p === lineIdx ? '#d2bd84' : (p < lineIdx ? '#638f83' : '#334045');
      c2.fillRect(px, boxY + 17, 9, 5);
    }

    const revealed = Math.min(line.text.length, Math.floor(local * 1.45));
    const shownText = line.text.slice(0, revealed);
    c2.font = '13px Silkscreen';
    c2.fillStyle = '#f2ece1';
    const words = shownText.split(' ');
    let cur = '';
    const wrapped = [];
    for(const w of words){
      if((cur + ' ' + w).length > 56){ wrapped.push(cur); cur = w; }
      else cur = cur ? cur + ' ' + w : w;
    }
    if(cur) wrapped.push(cur);
    wrapped.slice(0, 3).forEach((lw, i) => c2.fillText(lw, textLeft, boxY + 42 + i*18));
    c2.globalAlpha = alpha;
  }

  // Barra inferior de progreso y controles
  const progW = 140, progX = 16, progY = VH - 18;
  c2.fillStyle = '#222e31';
  c2.fillRect(progX, progY, progW, 4);
  c2.fillStyle = d.accent;
  c2.fillRect(progX, progY, progW * Math.min(1, t / Math.max(1, total)), 4);

  c2.textAlign = 'right';
  c2.textBaseline = 'bottom';
  c2.font = '10px Silkscreen';
  c2.fillStyle = '#e8ddc4';
  c2.globalAlpha = alpha * (0.65 + Math.sin(t*0.1)*0.2);
  const advLbl = (typeof CinematicDirector !== 'undefined') ? CinematicDirector.getAdvancePrompt() : 'ESPACIO';
  c2.fillText('[' + advLbl + '] AVANZAR · [ESC] SALTAR', VW - 14, VH - 10);
  c2.restore();
}
