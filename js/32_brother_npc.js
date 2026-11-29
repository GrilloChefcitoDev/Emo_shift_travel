/* ============================================================
   EMO-SHIFT TRAVEL v11 — MÓDULO 32: NPC DEL HERMANO
   ------------------------------------------------------------
   Sistema de NPC interactivo para el hermano de Nara.
   v11: usa el sprite REAL del hermano (48×48 PNG, idle
   breathing, 3 frames por dirección) de "Hermano de nara.zip"
   en assets/char/brother/. Fallback: sprite procedural de la
   Sombra (05c5_shadow_brother.js) si el PNG no carga.

   El NPC es INDEPENDIENTE de las cinemáticas: el hermano
   aparece en el nivel (tile 'Q') y se habla con E.

   Interacción:
   • Radio ~80px horizontal, ~50px vertical.
   • Línea de visión (no habla a través de muros '#').
   • Indicador "E · HABLAR" al entrar en rango.
   • E abre diálogo; ESPACIO/ENTER avanza; ESC cierra.
   • Cooldown anti-repique (no se re-dispara manteniendo E).
   • Diálogos contextuales por nivel y progreso (first/repeat).
   ============================================================ */
"use strict";

// ---------------- SPRITE PNG DEL HERMANO ----------------
const BROTHER_PNG = {
  frames: 3,          // 3 frames de idle breathing
  frameW: 48,
  frameH: 48,
  fps: 0.08,          // animación lenta (respiración)
  imgCache: {},
  loaded: false,

  preload(){
    if(this.loaded) return;
    for(const dir of ['east','west']){
      for(let i=0; i<this.frames; i++){
        const path = `assets/char/brother/idle_${dir}_${String(i).padStart(2,'0')}.png`;
        const img = new Image();
        this.imgCache[`${dir}|${i}`] = img;
        img.src = path;
      }
    }
    this.loaded = true;
  },

  getImage(dir, fi){
    const img = this.imgCache[`${dir}|${fi}`];
    if(img && img.complete && img.naturalWidth > 0) return img;
    return null;
  },
};
BROTHER_PNG.preload();

// Estado del NPC hermano en el nivel actual.
const BrotherNPC = {
  active: false,
  x: 0, y: 0,
  w: 18, h: 30,          // hitbox conceptual (coincide con Nara)
  facing: 1,             // 1 = este, -1 = oeste
  animTime: 0,
  state: 'idle',         // 'idle' | 'talking'
  cooldown: 0,
  levelKey: null,
};

// ---------------- DIÁLOGOS CONTEXTUALES ----------------
// v11 — Voz del hermano según referencias indie: recuerdos compartidos,
// bromas entre hermanos, evasión de temas dolorosos, pistas jugables
// sólo cuando hacen falta. Nada de frases crípticas en cada línea.
const BROTHER_DIALOGUES = {
  L1: {
    first: [
      {speaker:'RECUERDO DE TOMÁS', text:'¿Esa cinta sonaba igual que antes? Siempre se comía las eses.'},
      {speaker:'NARA',    text:'Todavía la guardo en el mismo bolsillo. El izquierdo.'},
      {speaker:'RECUERDO DE TOMÁS', text:'Claro, el izquierdo. Donde no se te caiga al correr... aunque corras poco.'},
      {speaker:'NARA',    text:'Yo no corro poco. Yo corro con estilo.'},
      {speaker:'RECUERDO DE TOMÁS', text:'Antes de seguir: no soy tu hermano aquí y ahora. Soy una parte de lo que vivieron. El Tomás real está en el hospital, recibiendo ayuda.'},
      {speaker:'NARA', text:'¿Y si no sé cómo acercarme?'},
      {speaker:'RECUERDO DE TOMÁS', text:'No tienes que resolverlo sola ni encontrar las palabras perfectas. Caminemos hasta que puedas elegir las tuyas.'},
      {speaker:'RECUERDO DE TOMÁS', text:'Sigue las vías, estrella fugaz. Los fragmentos recuerdan lo bueno y lo difícil.'},
    ],
    repeat: [
      {speaker:'RECUERDO DE TOMÁS', text:'Soy un recuerdo; no puedo saber qué siente él ahora. Pero sí recuerdo que nunca te dejaba cruzar sola un pasillo oscuro.'},
      {speaker:'NARA',    text:'¿Me estás cuidando o te estás riendo?'},
      {speaker:'RECUERDO DE TOMÁS', text:'Las dos cosas. Así éramos.'},
    ],
  },
  L4: {
    first: [
      {speaker:'RECUERDO DE TOMÁS', text:'¿Te acuerdas del charco de la azotea? Yo decía que era un mar.'},
      {speaker:'NARA',    text:'Y yo decía que eso era una excusa para no secarlo.'},
      {speaker:'RECUERDO DE TOMÁS', text:'Flota con Calma aquí. El recuerdo conserva el charco y la risa; no tiene que borrar las discusiones.'},
    ],
    repeat: [
      {speaker:'RECUERDO DE TOMÁS', text:'Calma no es quedarse quieto. Es dejar que la corriente haga la mitad del trabajo.'},
    ],
  },
  L7: {
    first: [
      {speaker:'RECUERDO DE TOMÁS', text:'Aquí las cosas que no miraste se ponen visibles. No pasa nada, mira despacio.'},
      {speaker:'NARA',    text:'¿Tú también dejaste cosas sin mirar?'},
      {speaker:'RECUERDO DE TOMÁS', text:'Todos. Por eso el Miedo sirve: enseña dónde poner el pie, no dónde esconderse.'},
    ],
    repeat: [
      {speaker:'RECUERDO DE TOMÁS', text:'Pulsa 3 y las plataformas ocultas aparecen. Parpadean, pero aguantan.'},
    ],
  },
  L10: {
    first: [
      {speaker:'RECUERDO DE TOMÁS', text:'¿Sabes qué me gusta de este recuerdo? El viento nos despeinaba igual. No puedo prometerte cómo se siente él ahora.'},
      {speaker:'NARA',    text:'El doble salto me debe algo después de todas esas caídas.'},
      {speaker:'RECUERDO DE TOMÁS', text:'Con Alegría salta dos veces. Confía en la segunda, aunque no veas dónde caes.'},
    ],
    repeat: [
      {speaker:'RECUERDO DE TOMÁS', text:'Las corrientes suben más si entras por el centro. Lo aprendí cayendo, obviamente.'},
    ],
  },
  L13: {
    first: [
      {speaker:'RECUERDO DE TOMÁS', text:'Cada puerta pide una llave distinta. Pero un recuerdo no tiene todas las respuestas de una persona.'},
      {speaker:'NARA',    text:'¿Y si no soy ninguna de esas llaves?'},
      {speaker:'RECUERDO DE TOMÁS', text:'Entonces la puerta se equivoca, no tú. Pisa el botón y comprobarás que cede.'},
    ],
    repeat: [
      {speaker:'RECUERDO DE TOMÁS', text:'El cristal se rompe si te detienes. En este nivel y en la vida, pero aquí es más rápido.'},
    ],
  },
  L15: {
    first: [
      {speaker:'RECUERDO DE TOMÁS', text:'Este depósito guarda las palabras que ninguno supo usar aquella noche. Recordarlo no significa justificarlo.'},
      {speaker:'NARA',    text:'No cambiaste de tema esa vez. Simplemente te fuiste.'},
      {speaker:'RECUERDO DE TOMÁS', text:'Lo sé. Guarda este recuerdo por mí: ahora sí puedo mirarlo.'},
    ],
    repeat: [
      {speaker:'RECUERDO DE TOMÁS', text:'El vapor de las válvulas empuja con Calma. Recuerda: primero Ira calienta, luego flota.'},
    ],
  },
  L16: {
    first: [
      {speaker:'RECUERDO DE TOMÁS', text:'Debajo de estos jardines hay cosas que evitábamos mirar. No tienes que bajar hasta que estés lista.'},
      {speaker:'NARA',    text:'¿Me protegías de una caída o de la verdad?'},
      {speaker:'RECUERDO DE TOMÁS', text:'De las dos. Ya estás grande: mira abajo cuando quieras, con Miedo puesto.'},
    ],
    repeat: [
      {speaker:'RECUERDO DE TOMÁS', text:'Los resortes no muerden. Bueno, la primera vez uno me mordió el orgullo.'},
    ],
  },
};

// Inicializa el NPC: busca la tile 'Q' y apoya sus pies en suelo sólido.
function initBrotherNPC(){
  BrotherNPC.active = false;
  BrotherNPC.levelKey = Game.levelKey;
  if(!Game.currentLevel || !Game.currentLevel.data) return;
  const data = Game.currentLevel.data;
  for(let y = data.length - 1; y >= 0; y--){
    const x = data[y].indexOf('Q');
    if(x >= 0){
      // No confiar solo en la fila del marcador: busca hierba bajo sus pies.
      // Si el mapa se edita y deja Q en el aire, lo baja hasta la primera
      // baldosa normal cercana en la misma columna.
      let groundRow = y + 1;
      while(groundRow < Math.min(data.length, y + 5) && data[groundRow][x] !== '#'){
        groundRow++;
      }
      if(data[groundRow]?.[x] !== '#') continue;
      BrotherNPC.x = x * CFG.TILE + (CFG.TILE - BrotherNPC.w) / 2;
      BrotherNPC.y = groundRow * CFG.TILE - BrotherNPC.h;
      BrotherNPC.active = true;
      BrotherNPC.facing = 1;
      BrotherNPC.state = 'idle';
      BrotherNPC.animTime = 0;
      BrotherNPC.cooldown = 0;
      return;
    }
  }
}

// ¿Nara dentro del radio de interacción?
function isPlayerNearBrother(){
  if(!BrotherNPC.active) return false;
  const dx = (Player.x + Player.w/2) - (BrotherNPC.x + BrotherNPC.w/2);
  const dy = (Player.y + Player.h/2) - (BrotherNPC.y + BrotherNPC.h/2);
  return Math.abs(dx) < 80 && Math.abs(dy) < 50;
}

// ¿Línea de visión libre? (sin muros '#' entre Nara y el hermano)
function hasLineOfSight(){
  if(!BrotherNPC.active) return false;
  const y = Math.floor((Player.y + Player.h/2) / CFG.TILE);
  const data = Game.currentLevel.data;
  if(y < 0 || y >= data.length) return false;
  const x1 = Math.floor(Math.min(Player.x, BrotherNPC.x) / CFG.TILE);
  const x2 = Math.floor(Math.max(Player.x + Player.w, BrotherNPC.x + BrotherNPC.w) / CFG.TILE);
  for(let x = x1; x <= x2; x++){
    if(x < 0 || x >= data[y].length) continue;
    if(data[y][x] === '#') return false;
  }
  return true;
}

// Inicia la conversación con el hermano.
function talkToBrother(){
  if(!BrotherNPC.active) return;
  if(BrotherNPC.state === 'talking') return;
  if(BrotherNPC.cooldown > 0) return;
  if(!isPlayerNearBrother() || !hasLineOfSight()) return;

  BrotherNPC.state = 'talking';
  BrotherNPC.cooldown = 20;
  BrotherNPC.facing = (Player.x < BrotherNPC.x) ? -1 : 1;

  const dlgSet = BROTHER_DIALOGUES[BrotherNPC.levelKey];
  const talked = Game.brotherTalked && Game.brotherTalked[BrotherNPC.levelKey];
  let lines;
  if(!dlgSet){
    lines = [
      {speaker:'RECUERDO DE TOMÁS', text:'Aparezco donde la cinta todavía suena. Soy lo que recuerdas de nosotros, no una ventana a lo que él piensa hoy.'},
      {speaker:'NARA',    text:'No quiero despedirme de él.'},
      {speaker:'RECUERDO DE TOMÁS', text:'No tienes que hacerlo. Puedes acercarte cuando estés preparada y dejar que él responda a su manera.'},
    ];
  } else {
    lines = talked ? dlgSet.repeat : dlgSet.first;
  }

  Game.dialogueQueue = lines.map(l => ({speaker:l.speaker, text:l.text}));
  Game.dialogueIndex = 0;
  Game._prevState = 'playing';
  Game.state = 'dialogue';
  if(!Game.brotherTalked) Game.brotherTalked = {};
  Game.brotherTalked[BrotherNPC.levelKey] = true;
  saveGame();
  showNextDialogueLine();
  Audio.sfx('menu');
}

// Avanza a la siguiente línea (ESPACIO/ENTER). Cierra al terminar.
function advanceBrotherDialogue(){
  if(Game.state !== 'dialogue') return;
  Game.dialogueIndex++;
  if(Game.dialogueIndex >= (Game.dialogueQueue ? Game.dialogueQueue.length : 0)){
    closeBrotherDialogue();
    return;
  }
  showNextDialogueLine();
}

// Cierra el diálogo y devuelve el control a Nara.
function closeBrotherDialogue(){
  Game.state = 'playing';
  Game.dialogueQueue = null;
  Game.dialogueIndex = 0;
  BrotherNPC.state = 'idle';
  BrotherNPC.cooldown = 15;
  const sub = document.getElementById('subBar');
  if(sub) sub.classList.remove('show');
  const spk = document.getElementById('subSpeaker');
  const txt = document.getElementById('subText');
  if(spk) spk.textContent = '';
  if(txt) txt.textContent = '';
}

// Muestra la línea actual en el subtítulo del HUD.
function showNextDialogueLine(){
  if(!Game.dialogueQueue || Game.dialogueIndex >= Game.dialogueQueue.length) return;
  const line = Game.dialogueQueue[Game.dialogueIndex];
  const spk = document.getElementById('subSpeaker');
  const txt = document.getElementById('subText');
  const sub = document.getElementById('subBar');
  if(spk) spk.textContent = line.speaker;
  if(txt) txt.textContent = line.text;
  if(sub) sub.classList.add('show');
}

// Update por frame: animación + cooldowns + mirar a Nara.
function updateBrotherNPC(){
  if(!BrotherNPC.active) return;
  BrotherNPC.animTime++;
  if(BrotherNPC.cooldown > 0) BrotherNPC.cooldown--;
  if(BrotherNPC.state !== 'talking' && isPlayerNearBrother()){
    BrotherNPC.facing = (Player.x + Player.w/2 < BrotherNPC.x + BrotherNPC.w/2) ? -1 : 1;
  }
}

// Render del hermano NPC: sprite PNG real (48×48) con fallback procedural.
function drawBrotherNPC(){
  if(!BrotherNPC.active) return;
  const sx = BrotherNPC.x - Game.camera.x;
  const spiritBob = Math.sin(BrotherNPC.animTime * 0.07) * 2;
  const sy = BrotherNPC.y - Game.camera.y - spiritBob;
  const dir = BrotherNPC.facing < 0 ? 'west' : 'east';

  // Sombra suave bajo los pies
  ctx.save();
  ctx.globalAlpha = 0.30;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(sx + BrotherNPC.w/2, sy + BrotherNPC.h, 16, 4, 0, 0, Math.PI*2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Aura sutil de espectro (lavanda, muy tenue — no neón)
  const aura = 0.10 + Math.sin(Game.time*0.06)*0.05;
  ctx.globalAlpha = aura;
  ctx.fillStyle = '#8E7CAE';
  ctx.beginPath();
  ctx.ellipse(sx + BrotherNPC.w/2, sy + BrotherNPC.h/2, 26, 40, 0, 0, Math.PI*2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // v11 — Sprite PNG real del hermano (idle breathing)
  const fi = Math.floor(BrotherNPC.animTime * BROTHER_PNG.fps) % BROTHER_PNG.frames;
  const img = BROTHER_PNG.getImage(dir, fi);
  let drawn = false;
  if(img){
    // El PNG es 48×48 y el hitbox conceptual es 18×30 → dibujar el sprite
    // anclado a los pies, centrado en el hitbox, con escala 1.0 (el sprite
    // ya tiene el tamaño correcto para Nara de 48px de alto).
    const drawW = BROTHER_PNG.frameW;
    const drawH = BROTHER_PNG.frameH;
    const footY = sy + BrotherNPC.h;              // pies al nivel del suelo
    const dx = sx + BrotherNPC.w/2 - drawW/2;
    const dy = footY - drawH + 2;                  // +2: los pies del sprite
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, dx, dy, drawW, drawH);
    drawn = true;
  }
  if(!drawn && typeof drawShadowBrother === 'function'){
    // Fallback: sprite procedural de la Sombra (05c5_shadow_brother.js)
    drawShadowBrother(ctx, sx, sy, 'idle', BrotherNPC.animTime, BrotherNPC.facing, 1, 1, null);
  }
  ctx.restore();

  // Indicador "E · HABLAR" dentro de rango y sin diálogo activo
  if(BrotherNPC.state !== 'talking' && isPlayerNearBrother() && hasLineOfSight()){
    const cx = sx + BrotherNPC.w/2;
    const cy = sy - 46;   // indicador de interacción encima del sprite
    const label = 'E · HABLAR';
    ctx.save();
    ctx.font = 'bold 10px Silkscreen';
    const tw = ctx.measureText(label).width;
    const bw = tw + 16, bh = 20;
    const bobY = cy + Math.sin(Game.time*0.1)*2;
    // Sombra + caja
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#12181f';
    ctx.fillRect(cx - bw/2 + 1, bobY - bh + 1, bw, bh);
    ctx.fillStyle = '#1f2a38';
    ctx.fillRect(cx - bw/2, bobY - bh, bw, bh);
    ctx.strokeStyle = '#e8ddc4';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - bw/2, bobY - bh, bw, bh);
    // Flecha hacia abajo
    ctx.fillStyle = '#1f2a38';
    ctx.beginPath();
    ctx.moveTo(cx-4, bobY); ctx.lineTo(cx+4, bobY); ctx.lineTo(cx, bobY+4);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#e8ddc4';
    ctx.beginPath();
    ctx.moveTo(cx-4, bobY); ctx.lineTo(cx, bobY+4); ctx.lineTo(cx+4, bobY);
    ctx.stroke();
    // Tecla E resaltada
    ctx.fillStyle = '#f4c842';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('E', cx - bw/2 + 10, bobY - bh/2);
    ctx.fillStyle = '#e8ddc4';
    ctx.textAlign = 'left';
    ctx.fillText('· HABLAR', cx - bw/2 + 18, bobY - bh/2);
    ctx.restore();
  }
}

// Reset al salir del nivel o reiniciar.
function resetBrotherNPC(){
  BrotherNPC.active = false;
  BrotherNPC.state = 'idle';
  BrotherNPC.cooldown = 0;
  BrotherNPC.animTime = 0;
}
