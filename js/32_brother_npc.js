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
  L11: {
    first: [
      {speaker:'RECUERDO DE TOMÁS', text:'Desde esta cumbre se ven varios caminos hacia adelante. No hace falta elegir el más corto ni el más duro para que cuente.'},
      {speaker:'NARA', text:'¿Y si todavía no estoy lista para llegar a La Voz Original?'},
      {speaker:'RECUERDO DE TOMÁS', text:'Entonces puedes tomar el desvío por lo pendiente y caminar a tu ritmo. Yo solo guardo lo que vivimos; el paso lo decides tú.'},
    ],
    repeat: [
      {speaker:'RECUERDO DE TOMÁS', text:'En la cumbre las cuatro emociones trabajan juntas: recuerda que los resortes y corrientes recargan tu dash aéreo.'},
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
  L20: {
    first: [
      {speaker:'RECUERDO DE TOMÁS', text:'El zumbido de la máquina de café… qué curioso cómo el recuerdo conserva hasta eso.'},
      {speaker:'NARA', text:'Afuera el hospital está igual de silencioso. A veces siento que tendría que estar haciendo algo más.'},
      {speaker:'RECUERDO DE TOMÁS', text:'No eres la doctora ni tienes que arreglarlo sola. Esperar acompañada y pedir ayuda a tía Clara también es cuidar.'},
    ],
    repeat: [
      {speaker:'RECUERDO DE TOMÁS', text:'Aquí el camino respira más despacio. Usa Calma si necesitas tomar aire entre saltos.'},
    ],
  },
  L24: {
    first: [
      {speaker:'RECUERDO DE TOMÁS', text:'Ya casi llegas al final de este andén. Después de la puerta, lo que sigue ya no es un recuerdo mío.'},
      {speaker:'NARA', text:'Me da un poco de miedo volver a la llamada real y no saber qué decir.'},
      {speaker:'RECUERDO DE TOMÁS', text:'No puedo saber qué siente él hoy en el hospital. Pero sí recuerdo que con un "hola" siempre encontrábamos por dónde empezar.'},
    ],
    repeat: [
      {speaker:'RECUERDO DE TOMÁS', text:'Cuando cruces hacia La Voz Original, recuerda que ninguna emoción sobra y ninguna manda sola.'},
    ],
  },
  S5: {
    first: [
      {speaker:'RECUERDO DE TOMÁS', text:'¿Ves las gotas bajando por la tubería? De niña decías que parecían el mapa de un tren secreto.'},
      {speaker:'NARA', text:'Y tú me seguías la corriente hasta que salía el bus.'},
      {speaker:'RECUERDO DE TOMÁS', text:'Algunas pistas no necesitan explicación grande: basta con seguir el rastro con calma.'},
    ],
    repeat: [
      {speaker:'RECUERDO DE TOMÁS', text:'En estas raíces el agua y el vapor hacen el camino. Ira calienta la válvula; Calma te eleva.'},
    ],
  },
};

// ---------------- DIÁLOGOS REACTIVOS AL PROGRESO ----------------
// Estos se mezclan con los diálogos normales basándose en el progreso global
const PROGRESS_REACTIVE_DIALOGUES = {
  // Fragmentos en nivel actual
  fragments: {
    low: [ // 0-33%
      {speaker:'RECUERDO DE TOMÁS', text:'Aún quedan muchos fragmentos por aquí. Los recuerdos no se guardan solos.'},
      {speaker:'RECUERDO DE TOMÁS', text:'Veo que el camino empieza a brillar. Sigue recogiendo lo que dejamos atrás.'},
    ],
    mid: [ // 34-66%
      {speaker:'RECUERDO DE TOMÁS', text:'Más de la mitad. Cada fragmento duele menos que el anterior, ¿verdad?'},
      {speaker:'RECUERDO DE TOMÁS', text:'Casi lo tienes. Lo que falta está en las esquinas que no miraste.'},
    ],
    high: [ // 67-99%
      {speaker:'RECUERDO DE TOMÁS', text:'Queda muy poco. El último siempre es el que más cuesta soltar.'},
      {speaker:'RECUERDO DE TOMÁS', text:'Casi completo. Cuando lo termines, este recuerdo brillará distinto.'},
    ],
    complete: [ // 100%
      {speaker:'RECUERDO DE TOMÁS', text:'Lo hiciste. Todos los fragmentos. Ahora este lugar recuerda lo que fuimos.'},
      {speaker:'NARA',    text:'Y sin embargo, me siento igual de incompleta.'},
      {speaker:'RECUERDO DE TOMÁS', text:'Esa sensación no se arregla con fragmentos. Se arregla con tiempo. Y él te espera al final.'},
    ],
  },

  // Progreso global - niveles completados
  levelsCompleted: {
    early: [ // 1-3
      {speaker:'RECUERDO DE TOMÁS', text:'Llevas pocos niveles. El viaje empieza en la estación, no en el destino.'},
      {speaker:'RECUERDO DE TOMÁS', text:'Los primeros pasos son los que más duelen. Pero también los que más importan.'},
    ],
    mid: [ // 4-7
      {speaker:'RECUERDO DE TOMÁS', text:'Ya has cruzado varias estaciones. El ritmo empieza a ser familiar.'},
      {speaker:'RECUERDO DE TOMÁS', text:'A veces pienso que el Tomás real estaría orgulloso. Otras, que solo querría que pararas a descansar.'},
    ],
    late: [ // 8-12
      {speaker:'RECUERDO DE TOMÁS', text:'Casi al final. Lo que viene ahora no se resuelve con saltos ni dashes.'},
      {speaker:'RECUERDO DE TOMÁS', text:'Has llegado lejos. Más lejos de lo que yo llegué en mi momento.'},
    ],
    final: [ // 13+
      {speaker:'RECUERDO DE TOMÁS', text:'El último tramo. No hay más recuerdos después de este. Solo él.'},
      {speaker:'NARA',    text:'¿Y si no sé qué decir cuando le vea?'},
      {speaker:'RECUERDO DE TOMÁS', text:'Entonces no digas nada. Solo estate ahí. A veces eso es todo lo que hace falta.'},
    ],
  },

  // Jefes derrotados
  bossesDefeated: {
    1: [
      {speaker:'RECUERDO DE TOMÁS', text:'Derrotaste al primero. El Eco Menor era solo la bienvenida. Lo que viene... pesa más.'},
    ],
    2: [
      {speaker:'RECUERDO DE TOMÁS', text:'Dos jefes. El Guardián del Silencio cayó. Tu ira ya no es solo ruido; es dirección.'},
    ],
    3: [
      {speaker:'RECUERDO DE TOMÁS', text:'Tres. El Espejo te devolvió tu propia cara. Duele verse desde fuera, ¿verdad?'},
      {speaker:'NARA',    text:'Me vi huyendo. Me vi quedándome. Me vi eligiéndome.'},
      {speaker:'RECUERDO DE TOMÁS', text:'Y por eso ganaste. El Espejo no se vence con fuerza. Se vence con verdad.'},
    ],
    4: [
      {speaker:'RECUERDO DE TOMÁS', text:'Los cuatro ecos callaron. La Corona Final ya no tiene guardianes. Solo tú y la puerta.'},
      {speaker:'NARA',    text:'Todo este viaje... ¿para qué?'},
      {speaker:'RECUERDO DE TOMÁS', text:'Para que cuando abras esa puerta, no tengas que cargar con nada que no sea tuyo.'},
    ],
  },

  // Emociones desbloqueadas
  emotionsUnlocked: {
    calma: [
      {speaker:'RECUERDO DE TOMÁS', text:'Calma. La primera vez que flotaste fue en el charco de la azotea. Yo te empujé sin querer.'},
      {speaker:'NARA',    text:'Y yo te salpicé a propósito.'},
      {speaker:'RECUERDO DE TOMÁS', text:'Flota de verdad esta vez. El agua recuerda quién fuimos.'},
    ],
    miedo: [
      {speaker:'RECUERDO DE TOMÁS', text:'Miedo. No para esconderte. Para ver lo que los demás ignoran. Las plataformas que solo existen si las miras.'},
      {speaker:'NARA',    text:'¿Y si lo que veo no me gusta?'},
      {speaker:'RECUERDO DE TOMÁS', text:'Entonces el Miedo hizo su trabajo. Te avisó. Ahora decides tú.'},
    ],
    alegria: [
      {speaker:'RECUERDO DE TOMÁS', text:'Alegría. El doble salto. La vez que saltamos del columpio al mismo tiempo y reímos hasta que nos dolió el estómago.'},
      {speaker:'NARA',    text:'Aterricé mal. Tú me llevaste a casa a la espalda.'},
      {speaker:'RECUERDO DE TOMÁS', text:'Segunda oportunidad. Siempre hay una segunda oportunidad si saltas con fe.'},
    ],
  },

  // Bestiario - especies descubiertas
  bestiary: {
    few: [ // 1-3
      {speaker:'RECUERDO DE TOMÁS', text:'Empezaste el bestiario. Cada criatura es un recuerdo que se negó a irse.'},
    ],
    some: [ // 4-6
      {speaker:'RECUERDO DE TOMÁS', text:'Medio bestiario. Ya sabes qué emoción calma a cada uno. Eso es más poder del que crees.'},
    ],
    many: [ // 7+
      {speaker:'RECUERDO DE TOMÁS', text:'Casi completo. Conoces a todas las sombras por su nombre. Ya no te sorprenden.'},
      {speaker:'NARA',    text:'¿Y si una de ellas soy yo?'},
      {speaker:'RECUERDO DE TOMÁS', text:'Entonces la conoces mejor que nadie. Y sabes exactamente cómo calmarla.'},
    ],
  },

  // Recuerdos desbloqueados (cinemáticas de memoria)
  memoriesUnlocked: {
    few: [ // 1-3
      {speaker:'RECUERDO DE TOMÁS', text:'Has visto algunas cinemáticas de memoria. Esos momentos... son nuestros, no solo tuyos.'},
    ],
    some: [ // 4-7
      {speaker:'RECUERDO DE TOMÁS', text:'Cada memoria desbloqueada es una herida que deja de sangrar. No que cicatrice: que deja de sangrar.'},
    ],
    many: [ // 8+
      {speaker:'RECUERDO DE TOMÁS', text:'Casi todas las memorias. El álbum está lleno. Solo falta la última foto: la de hoy.'},
    ],
  },

  // Fragmentos totales recogidos en toda la partida
  totalFragments: {
    milestone50: [
      {speaker:'RECUERDO DE TOMÁS', text:'50 fragmentos. Cincuenta pedazos de nosotros que elegiste no olvidar.'},
    ],
    milestone100: [
      {speaker:'RECUERDO DE TOMÁS', text:'100 fragmentos. Cien veces te detuviste a recoger lo que se caía. Eso cuenta más que cualquier dash.'},
      {speaker:'NARA',    text:'A veces solo los recogía para no tener que mirar adelante.'},
      {speaker:'RECUERDO DE TOMÁS', text:'Y aun así miraste. Cada vez. Esa es la diferencia.'},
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

  // v14 — Integrar diálogos reactivos al progreso
  lines = integrateProgressDialogue(lines);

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

    // v14 - Reactividad: si el jugador se queda parado, el hermano suelta comentarios
    if (Math.random() < 0.0002) {
        const ambientLines = [
            '¿Recuerdas cómo bajábamos las escaleras? Saltando de tres en tres.',
            'Este lugar parece estancado, igual que mis pensamientos de aquella vez.',
            'No te apures, Nara. A veces, quedarse quieto es la forma más rápida de avanzar.',
            'Cuidado donde pisas, este recuerdo tiene grietas.',
            '¿Crees que el Tomás real esté pensando en nosotras ahora?',
            'Ojalá el tiempo no se sintiera tan pesado aquí.'
        ];
        const line = ambientLines[Math.floor(Math.random() * ambientLines.length)];

        // Disparar diálogo de ambiente (no requiere interacción directa)
        Game.dialogueQueue = [{speaker:'RECUERDO DE TOMÁS', text:line}];
        Game.dialogueIndex = 0;
        Game._prevState = Game.state;
        Game.state = 'dialogue';
        showNextDialogueLine();
        setTimeout(closeBrotherDialogue, 4000); // Se cierra solo
    }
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

// Selecciona diálogos reactivos basados en el progreso actual del jugador
function getProgressReactiveDialogue() {
  const lines = [];

  // Fragmentos en nivel actual
  if (Game.fragmentsTotal > 0) {
    const fragRatio = Game.fragmentsCollected / Game.fragmentsTotal;
    let fragCategory = 'low';
    if (fragRatio >= 0.67) fragCategory = 'high';
    else if (fragRatio >= 0.34) fragCategory = 'mid';
    else if (fragRatio === 1.0) fragCategory = 'complete';

    const fragLines = PROGRESS_REACTIVE_DIALOGUES.fragments[fragCategory];
    if (fragLines && fragLines.length > 0) {
      const line = fragLines[Math.floor(Math.random() * fragLines.length)];
      lines.push(line);
    }
  }

  // Niveles completados
  const completedCount = Game.completedLevels ? Game.completedLevels.length : 0;
  let levelCategory = 'early';
  if (completedCount >= 13) levelCategory = 'final';
  else if (completedCount >= 8) levelCategory = 'late';
  else if (completedCount >= 4) levelCategory = 'mid';

  const levelLines = PROGRESS_REACTIVE_DIALOGUES.levelsCompleted[levelCategory];
  if (levelLines && levelLines.length > 0) {
    const line = levelLines[Math.floor(Math.random() * levelLines.length)];
    lines.push(line);
  }

  // Jefes derrotados
  const bossesCount = Game.stats.bossesDefeated || 0;
  if (bossesCount > 0 && bossesCount <= 4) {
    const bossLines = PROGRESS_REACTIVE_DIALOGUES.bossesDefeated[bossesCount];
    if (bossLines && bossLines.length > 0) {
      const line = bossLines[Math.floor(Math.random() * bossLines.length)];
      lines.push(line);
    }
  }

  // Emociones desbloqueadas (revisar la más reciente)
  const unlockedEmotions = [];
  if (isEmotionUnlocked('calma')) unlockedEmotions.push('calma');
  if (isEmotionUnlocked('miedo')) unlockedEmotions.push('miedo');
  if (isEmotionUnlocked('alegria')) unlockedEmotions.push('alegria');
  if (unlockedEmotions.length > 0) {
    const latestEmotion = unlockedEmotions[unlockedEmotions.length - 1];
    const emotionLines = PROGRESS_REACTIVE_DIALOGUES.emotionsUnlocked[latestEmotion];
    if (emotionLines && emotionLines.length > 0) {
      const line = emotionLines[Math.floor(Math.random() * emotionLines.length)];
      lines.push(line);
    }
  }

  // Bestiario - especies descubiertas
  if (typeof Bestiary !== 'undefined') {
    const discoveredCount = Bestiary.getDiscoveredCount ? Bestiary.getDiscoveredCount() : 0;
    let bestiaryCategory = 'few';
    if (discoveredCount >= 7) bestiaryCategory = 'many';
    else if (discoveredCount >= 4) bestiaryCategory = 'some';

    const bestiaryLines = PROGRESS_REACTIVE_DIALOGUES.bestiary[bestiaryCategory];
    if (bestiaryLines && bestiaryLines.length > 0) {
      const line = bestiaryLines[Math.floor(Math.random() * bestiaryLines.length)];
      lines.push(line);
    }
  }

  // Recuerdos desbloqueados (cinemáticas)
  const memoriesCount = Game.unlockedMemories ? Object.keys(Game.unlockedMemories).filter(k => Game.unlockedMemories[k]).length : 0;
  if (memoriesCount > 0) {
    let memoryCategory = 'few';
    if (memoriesCount >= 8) memoryCategory = 'many';
    else if (memoriesCount >= 4) memoryCategory = 'some';

    const memoryLines = PROGRESS_REACTIVE_DIALOGUES.memoriesUnlocked[memoryCategory];
    if (memoryLines && memoryLines.length > 0) {
      const line = memoryLines[Math.floor(Math.random() * memoryLines.length)];
      lines.push(line);
    }
  }

  // Fragmentos totales hitos
  const totalFrags = Game.totalFragments || 0;
  if (totalFrags >= 100) {
    const fragLines = PROGRESS_REACTIVE_DIALOGUES.totalFragments.milestone100;
    if (fragLines && fragLines.length > 0) {
      const line = fragLines[Math.floor(Math.random() * fragLines.length)];
      lines.push(line);
    }
  } else if (totalFrags >= 50) {
    const fragLines = PROGRESS_REACTIVE_DIALOGUES.totalFragments.milestone50;
    if (fragLines && fragLines.length > 0) {
      const line = fragLines[Math.floor(Math.random() * fragLines.length)];
      lines.push(line);
    }
  }

  return lines;
}

// Integra diálogos reactivos en la conversación con el hermano
function integrateProgressDialogue(baseLines) {
  const reactiveLines = getProgressReactiveDialogue();
  if (reactiveLines.length === 0) return baseLines;

  // Insertar 1-2 líneas reactivas aleatoriamente en la conversación
  const result = [...baseLines];
  const insertCount = Math.min(2, reactiveLines.length);

  for (let i = 0; i < insertCount; i++) {
    const reactiveLine = reactiveLines[i];
    // Insertar después de una línea de NARA o al 40-60% de la conversación
    const insertIndex = Math.floor(result.length * (0.4 + Math.random() * 0.3));
    result.splice(insertIndex, 0, reactiveLine);
  }

  return result;
}

// Reset al salir del nivel o reiniciar.
function resetBrotherNPC(){
  BrotherNPC.active = false;
  BrotherNPC.state = 'idle';
  BrotherNPC.cooldown = 0;
  BrotherNPC.animTime = 0;
}
