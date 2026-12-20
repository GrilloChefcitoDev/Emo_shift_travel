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

// ---------------- PERFILES DE ALMAS DEL ANDÉN CERO (4 VOCES) ----------------
// Cada estación con tile 'Q' alberga un habitante o eco con voz propia,
// paleta de aura, insignia sobre la cabeza y memoria de las decisiones de Nara.
const NPC_SOUL_BY_LEVEL = {
  L1:  'tomas',
  L4:  'tomas',
  L10: 'tomas',
  L20: 'tomas',
  L24: 'tomas',
  L15: 'relojero',
  L13: 'relojero',
  L7:  'lira',
  L16: 'lira',
  L11: 'maquinista',
  S5:  'maquinista',
};

const NPC_SOUL_META = {
  tomas:      { id:'tomas',      name:'PROYECCIÓN DE TOMÁS', short:'PROY. TOMÁS',    aura:'#7ec4cf', badge:'#f0d79a', symbol:'♪' },
  relojero:   { id:'relojero',   name:'DON AURELIO',         short:'DON AURELIO',    aura:'#e2b659', badge:'#f4d37c', symbol:'◷' },
  lira:       { id:'lira',       name:'LIRA',                short:'LIRA',           aura:'#c792ea', badge:'#dfb8f7', symbol:'◈' },
  maquinista: { id:'maquinista', name:'EL MAQUINISTA',       short:'EL MAQUINISTA',  aura:'#d97757', badge:'#f09a7a', symbol:'❖' },
};

function getCurrentNPCSoul(levelKey){
  const id = NPC_SOUL_BY_LEVEL[levelKey || BrotherNPC.levelKey] || 'tomas';
  return NPC_SOUL_META[id] || NPC_SOUL_META.tomas;
}

// ---------------- DIÁLOGOS CONTEXTUALES (CANON SECCIÓN 1) ----------------
// 4 voces diferenciadas: Eco de Tomás (vínculo cálido a través de la cinta),
// Don Aurelio (relojero nostálgico), Lira (pasajera temerosa y observadora),
// El Maquinista Silencioso (guardián sobrio del umbral entre vida y muerte).
const BROTHER_DIALOGUES = {
  L1: {
    first: [
      {speaker:'PROYECCIÓN DE TOMÁS', text:'¿Escuchas ese zumbido tibio al inicio de la pista? Siempre se comía las eses… creo que la grabamos un jueves. ¿O era domingo?'},
      {speaker:'NARA', text:'Era sábado en la tarde, Tomás. Cuando nadie estaba peleando en la sala.'},
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Ves, ya se nota que no soy tu hermano de carne y hueso: soy la proyección que tu mente armó con nuestros recuerdos. Solo sé lo que tú recuerdas conmigo.'},
      {speaker:'NARA', text:'¿Y el Tomás real?'},
      {speaker:'PROYECCIÓN DE TOMÁS', text:'No puedo verlo desde aquí ni saber qué está pensando ahora. Pero si nuestra música suena en este andén, es porque allá afuera alguien sigue buscando llegar hasta ti.'},
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Tómate un respiro en este refugio, habla con Doña Carmen si quieres, y usa Ira (1) + Dash (SHIFT) cuando encuentres una barrera frágil.'},
    ],
    repeat: [
      {speaker:'PROYECCIÓN DE TOMÁS', text:'No sé todo lo que guarda El Andén Cero, pero sí recuerdo cómo te gustaba explorar cada rincón antes de cruzar una puerta.'},
      {speaker:'NARA', text:'Gracias por quedarte cerca, aunque seas un recuerdo mío.'},
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Al fin y al cabo, soy la parte de tu memoria que sabe que mereces cuidado.'},
    ],
  },
  L4: {
    first: [
      {speaker:'PROYECCIÓN DE TOMÁS', text:'¿Te acuerdas del charco de la azotea? Yo juraba que era un mar y… espera, ¿hicimos barcos de papel o tapas de botella?'},
      {speaker:'NARA', text:'Barcos con las hojas viejas de mi cuaderno. Ese día no tuvimos que escondernos de nadie.'},
      {speaker:'PROYECCIÓN DE TOMÁS', text:'A veces me faltan detalles porque soy parte de tu memoria, Nara. Usa Calma (2) aquí para flotar sobre el agua y respirar sin apuro.'},
    ],
    repeat: [
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Con Calma (2) flotas sobre el agua y caes más suave. Si calientas una válvula con Ira, el vapor te eleva.'},
    ],
  },
  L7: {
    first: [
      {speaker:'LIRA', text:'Shhh… si caminas tan rápido no ves los escalones que desaparecen.'},
      {speaker:'NARA', text:'¿Quién eres? No te había visto en el andén anterior.'},
      {speaker:'LIRA', text:'Soy Lira. Llevo mucho tiempo mirando estos cables nocturnos sin atreverme a cruzar. Aquí arriba, lo que te asusta también puede sostenerte.'},
      {speaker:'NARA', text:'¿El miedo sirve para avanzar?'},
      {speaker:'LIRA', text:'Cuando activas Miedo (3), los puentes invisibles se iluminan. A veces reconocer que algo asusta es lo único que te impide caer al vacío.'},
    ],
    repeat: [
      {speaker:'LIRA', text:'Pulsa 3 para revelar las plataformas ocultas y ver venir a los enemigos que caen desde lo alto.'},
    ],
  },
  L10: {
    first: [
      {speaker:'PROYECCIÓN DE TOMÁS', text:'El viento de aquí arriba despeina igual que en la terraza donde volábamos cometas de plástico.'},
      {speaker:'NARA', text:'A veces me da rabia pensar en lo que quedó roto en casa… y luego recuerdo estas tardes y todo se mezcla.'},
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Es normal que se mezcle. Con Alegría (4) tienes doble salto y aprovechas las corrientes ascendentes. Confía en el segundo impulso.'},
    ],
    repeat: [
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Con Alegría (4) también rebotas mucho más alto sobre los farolines flotantes y recargas tu dash aéreo.'},
    ],
  },
  L13: {
    first: [
      {speaker:'DON AURELIO', text:'Otra viajera en la estación de los reflejos… ¿Vienes a arreglar un minuto pasado o a aprender a soltarlo?'},
      {speaker:'NARA', text:'Los espejos muestran cosas que preferiría olvidar.'},
      {speaker:'DON AURELIO', text:'Los relojes se rompen cuando uno intenta girar las agujas hacia atrás, muchacha. Pisa el interruptor y mira de frente lo que se abre.'},
    ],
    repeat: [
      {speaker:'DON AURELIO', text:'El cristal frágil cede si te quedas quieta demasiado tiempo. Igual que el pasado cuando lo miras sin avanzar.'},
    ],
  },
  L15: {
    first: [
      {speaker:'DON AURELIO', text:'Buenas noches, pequeña. Soy Aurelio, relojero de oficio. Llevo años ajustando estas tuberías para conservar una tarde de domingo que ya pasó.'},
      {speaker:'NARA', text:'¿Usted también está atrapado en El Andén Cero?'},
      {speaker:'DON AURELIO', text:'Todos los que habitamos este umbral dejamos una pregunta abierta. Si calientas las válvulas con Ira y flotas con Calma, el vapor te llevará más alto.'},
    ],
    repeat: [
      {speaker:'DON AURELIO', text:'Primero Ira para despertar la válvula; luego Calma para dejarte llevar por el vapor. El tiempo también tiene su ritmo.'},
    ],
  },
  L11: {
    first: [
      {speaker:'EL MAQUINISTA', text:'Has llegado a la cumbre, Nara. Desde aquí se ven las vías que llevan directo a La Voz Original y los desvíos hacia lo que aún dejaste pendiente.'},
      {speaker:'NARA', text:'¿Usted conduce el tren que saca a las almas de aquí?'},
      {speaker:'EL MAQUINISTA', text:'Yo solo mantengo limpias las señales. El Andén Cero existe entre la vida y la muerte para que cada alma mire su historia sin engaños y decida por sí misma.'},
      {speaker:'EL MAQUINISTA', text:'Ningún amor de afuera puede elegir en tu lugar; solo puede alumbrar el andén mientras tú tomas tu decisión.'},
    ],
    repeat: [
      {speaker:'EL MAQUINISTA', text:'Si tomas la ruta hacia lo pendiente (L19–L24) o exploras los recuerdos ocultos, comprenderás mejor lo que aguarda tras La Voz Original.'},
    ],
  },
  L16: {
    first: [
      {speaker:'LIRA', text:'Este jardín crece entre rieles viejos. Pensé que después de tanto dolor nada podía volver a brotar aquí.'},
      {speaker:'NARA', text:'Mi mamá cuidaba plantas pequeñas en la ventana incluso en los días peores.'},
      {speaker:'LIRA', text:'Entonces ya entiendes el secreto del jardín: cuidar algo vivo no borra las cicatrices, pero te recuerda que sigues aquí.'},
    ],
    repeat: [
      {speaker:'LIRA', text:'Si te acercas al borde con Miedo activo, verás senderos que casi nadie nota. Y los resortes te impulsan sin lastimarte.'},
    ],
  },
  L20: {
    first: [
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Esta sala de espera se parece a tantas tardes en que nos sentábamos sin saber qué iba a pasar en casa.'},
      {speaker:'NARA', text:'A veces siento culpa por todo lo que otros descargaron sobre nosotros… y hasta por no haber visto antes cuánto le pesaba todo a Tomás.'},
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Escúchame bien, Nara: nada de lo que pasó en casa ni la crisis que lo llevó al hospital fueron tu culpa. Y nadie puede exigirte que perdones lo que todavía te duele.'},
    ],
    repeat: [
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Descansa en la banca si lo necesitas. Aquí no hay enemigos; solo gente que sabe lo que es esperar.'},
    ],
  },
  L24: {
    first: [
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Ya casi llegas a La Voz Original. Después de esa puerta, yo no puedo cruzar contigo: soy un recuerdo tuyo, y lo que viene es tu vida real.'},
      {speaker:'NARA', text:'Me da miedo despertar y que los problemas de antes sigan ahí.'},
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Seguirán ahí, pero tú ya no eres la niña que tenía que callar todo sola. Puedes pedir ayuda, poner límites y elegir con quién caminas.'},
    ],
    repeat: [
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Cuando cruces hacia La Voz Original, recuerda: ninguna emoción sobra y ninguna manda sola.'},
    ],
  },
  S5: {
    first: [
      {speaker:'EL MAQUINISTA', text:'Pocas almas descienden hasta las Raíces del Prisma. Aquí se mezclan las señales de todos los que aún escuchan una voz desde el mundo vivo.'},
      {speaker:'NARA', text:'¿La música de Tomás es lo único que me mantiene conectada?'},
      {speaker:'EL MAQUINISTA', text:'La cinta tendió el puente, Nara. Pero quien caminó cada tramo y escuchó a quienes sufrían aquí fuiste tú. Eso cambia la frecuencia del umbral.'},
    ],
    repeat: [
      {speaker:'EL MAQUINISTA', text:'Las raíces guardan secretos que abren una comprensión más honda al final del viaje. Usa Ira y Calma en las válvulas para salir.'},
    ],
  },
};

// ---------------- DIÁLOGOS REACTIVOS AL PROGRESO ----------------
// Estos se mezclan con los diálogos normales basándose en el progreso global
const PROGRESS_REACTIVE_DIALOGUES = {
  // Fragmentos en nivel actual
  fragments: {
    low: [ // 0-33%
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Aún quedan muchos fragmentos por aquí. Los recuerdos no se guardan solos.'},
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Veo que el camino empieza a brillar. Sigue recogiendo lo que dejamos atrás.'},
    ],
    mid: [ // 34-66%
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Más de la mitad. Cada fragmento duele menos que el anterior, ¿verdad?'},
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Casi lo tienes. Lo que falta está en las esquinas que no miraste.'},
    ],
    high: [ // 67-99%
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Queda muy poco. El último siempre es el que más cuesta soltar.'},
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Casi completo. Cuando lo termines, este recuerdo brillará distinto.'},
    ],
    complete: [ // 100%
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Lo hiciste. Todos los fragmentos. Ahora este lugar recuerda lo que fuimos.'},
      {speaker:'NARA',    text:'Y sin embargo, me siento igual de incompleta.'},
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Esa sensación no se arregla con fragmentos. Se arregla con tiempo. Y él te espera al final.'},
    ],
  },

  // Progreso global - niveles completados
  levelsCompleted: {
    early: [ // 1-3
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Llevas pocos niveles. El viaje empieza en la estación, no en el destino.'},
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Los primeros pasos son los que más duelen. Pero también los que más importan.'},
    ],
    mid: [ // 4-7
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Ya has cruzado varias estaciones. El ritmo empieza a ser familiar.'},
      {speaker:'PROYECCIÓN DE TOMÁS', text:'A veces pienso que el Tomás real estaría orgulloso. Otras, que solo querría que pararas a descansar.'},
    ],
    late: [ // 8-12
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Casi al final. Lo que viene ahora no se resuelve con saltos ni dashes.'},
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Has llegado lejos. Más lejos de lo que yo llegué en mi momento.'},
    ],
    final: [ // 13+
      {speaker:'PROYECCIÓN DE TOMÁS', text:'El último tramo. No hay más recuerdos después de este. Solo él.'},
      {speaker:'NARA',    text:'¿Y si no sé qué decir cuando le vea?'},
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Entonces no digas nada. Solo estate ahí. A veces eso es todo lo que hace falta.'},
    ],
  },

  // Jefes derrotados
  bossesDefeated: {
    1: [
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Derrotaste al primero. El Eco Menor era solo la bienvenida. Lo que viene... pesa más.'},
    ],
    2: [
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Dos jefes. El Guardián del Silencio cayó. Tu ira ya no es solo ruido; es dirección.'},
    ],
    3: [
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Tres. El Espejo te devolvió tu propia cara. Duele verse desde fuera, ¿verdad?'},
      {speaker:'NARA',    text:'Me vi huyendo. Me vi quedándome. Me vi eligiéndome.'},
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Y por eso ganaste. El Espejo no se vence con fuerza. Se vence con verdad.'},
    ],
    4: [
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Los cuatro ecos callaron. La Corona Final ya no tiene guardianes. Solo tú y la puerta.'},
      {speaker:'NARA',    text:'Todo este viaje... ¿para qué?'},
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Para que cuando abras esa puerta, no tengas que cargar con nada que no sea tuyo.'},
    ],
  },

  // Emociones desbloqueadas
  emotionsUnlocked: {
    calma: [
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Calma. La primera vez que flotaste fue en el charco de la azotea. Yo te empujé sin querer.'},
      {speaker:'NARA',    text:'Y yo te salpicé a propósito.'},
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Flota de verdad esta vez. El agua recuerda quién fuimos.'},
    ],
    miedo: [
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Miedo. No para esconderte. Para ver lo que los demás ignoran. Las plataformas que solo existen si las miras.'},
      {speaker:'NARA',    text:'¿Y si lo que veo no me gusta?'},
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Entonces el Miedo hizo su trabajo. Te avisó. Ahora decides tú.'},
    ],
    alegria: [
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Alegría. El doble salto. La vez que saltamos del columpio al mismo tiempo y reímos hasta que nos dolió el estómago.'},
      {speaker:'NARA',    text:'Aterricé mal. Tú me llevaste a casa a la espalda.'},
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Segunda oportunidad. Siempre hay una segunda oportunidad si saltas con fe.'},
    ],
  },

  // Bestiario - especies descubiertas
  bestiary: {
    few: [ // 1-3
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Empezaste el bestiario. Cada criatura es un recuerdo que se negó a irse.'},
    ],
    some: [ // 4-6
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Medio bestiario. Ya sabes qué emoción calma a cada uno. Eso es más poder del que crees.'},
    ],
    many: [ // 7+
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Casi completo. Conoces a todas las sombras por su nombre. Ya no te sorprenden.'},
      {speaker:'NARA',    text:'¿Y si una de ellas soy yo?'},
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Entonces la conoces mejor que nadie. Y sabes exactamente cómo calmarla.'},
    ],
  },

  // Recuerdos desbloqueados (cinemáticas de memoria)
  memoriesUnlocked: {
    few: [ // 1-3
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Has visto algunas cinemáticas de memoria. Esos momentos... son nuestros, no solo tuyos.'},
    ],
    some: [ // 4-7
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Cada memoria desbloqueada es una herida que deja de sangrar. No que cicatrice: que deja de sangrar.'},
    ],
    many: [ // 8+
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Casi todas las memorias. El álbum está lleno. Solo falta la última foto: la de hoy.'},
    ],
  },

  // Fragmentos totales recogidos en toda la partida
  totalFragments: {
    milestone50: [
      {speaker:'PROYECCIÓN DE TOMÁS', text:'50 fragmentos. Cincuenta pedazos de nosotros que elegiste no olvidar.'},
    ],
    milestone100: [
      {speaker:'PROYECCIÓN DE TOMÁS', text:'100 fragmentos. Cien veces te detuviste a recoger lo que se caía. Eso cuenta más que cualquier dash.'},
      {speaker:'NARA',    text:'A veces solo los recogía para no tener que mirar adelante.'},
      {speaker:'PROYECCIÓN DE TOMÁS', text:'Y aun así miraste. Cada vez. Esa es la diferencia.'},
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

  const soul = getCurrentNPCSoul(BrotherNPC.levelKey);
  if(!Game.soulsMet) Game.soulsMet = {};
  Game.soulsMet[soul.id] = true;

  const dlgSet = BROTHER_DIALOGUES[BrotherNPC.levelKey];
  const talked = Game.brotherTalked && Game.brotherTalked[BrotherNPC.levelKey];
  let lines;
  if(!dlgSet){
    lines = [
      {speaker:soul.name, text:'Aparezco donde la cinta todavía suena. Soy un eco de lo que recuerdas, no la decisión final.'},
      {speaker:'NARA',    text:'Todavía intento entender qué me espera al salir de aquí.'},
      {speaker:soul.name, text:'Camina a tu ritmo. Ninguna respuesta real se fuerza.'},
    ];
  } else {
    lines = (talked ? dlgSet.repeat : dlgSet.first).slice();
  }

  // Reacción a decisiones tomadas por Nara con Don Aurelio y Lira
  if(soul.id === 'relojero' && Game.decisions && Game.decisions.relojero){
    lines.push({
      speaker: 'DON AURELIO',
      text: Game.decisions.relojero === 'acompanar'
        ? 'Aún guardo tus palabras, pequeña. A veces escuchar sin prisa devuelve el pulso a un reloj parado.'
        : 'Seguí tu consejo y dejé que las manecillas avanzaran sin forzarlas. Duele un poco, pero ya respiro mejor.',
    });
  }
  if(soul.id === 'lira' && Game.decisions && Game.decisions.lira){
    lines.push({
      speaker: 'LIRA',
      text: Game.decisions.lira === 'acompanar'
        ? 'Cruzar contigo me enseñó que el miedo no manda cuando alguien camina al lado.'
        : 'Gracias por no presionarme. Saber que puedo tomarme mi tiempo me dio valor para dar el primer paso.',
    });
  }

  // Integrar diálogo reactivo al progreso solo para el Eco de Tomás (para no mezclar voces)
  if(soul.id === 'tomas'){
    lines = integrateProgressDialogue(lines);
  }

  lines.forEach(l => {
    if(typeof recordNarrativeLog === 'function') recordNarrativeLog(l.speaker, l.text, BrotherNPC.levelKey);
  });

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

// Muestra la línea actual en el subtítulo del HUD con retrato pixel-art unificado 96x96.
function showNextDialogueLine(){
  if(!Game.dialogueQueue || Game.dialogueIndex >= Game.dialogueQueue.length) return;
  const line = Game.dialogueQueue[Game.dialogueIndex];
  const spk = document.getElementById('subSpeaker');
  const txt = document.getElementById('subText');
  const sub = document.getElementById('subBar');
  if(spk) spk.textContent = line.speaker;
  if(txt) txt.textContent = line.text;
  if(sub){
    let port = document.getElementById('subPortrait');
    if(!port){
      port = document.createElement('img');
      port.id = 'subPortrait';
      port.className = 'dialogue-portrait';
      port.alt = '';
      sub.insertBefore(port, sub.firstChild);
    }
    const pUrl = (typeof UnifiedPortraits !== 'undefined') ? UnifiedPortraits.getURL(line.speaker, line.text, line.expression) : null;
    if(pUrl){
      port.src = pUrl;
      port.style.display = 'block';
    } else {
      port.style.display = 'none';
    }
    sub.classList.add('show');
  }
}

// Update por frame: animación + cooldowns + mirar a Nara (sin secuestrar controles aleatoriamente).
function updateBrotherNPC(){
  if(!BrotherNPC.active) return;
  BrotherNPC.animTime++;
  if(BrotherNPC.cooldown > 0) BrotherNPC.cooldown--;
  if(BrotherNPC.state !== 'talking' && isPlayerNearBrother()){
    BrotherNPC.facing = (Player.x + Player.w/2 < BrotherNPC.x + BrotherNPC.w/2) ? -1 : 1;
  }
}

// Render del NPC habitante del Andén: sprite PNG real + identidad visual por alma.
function drawBrotherNPC(){
  if(!BrotherNPC.active) return;
  const soul = getCurrentNPCSoul(BrotherNPC.levelKey);
  const sx = BrotherNPC.x - Game.camera.x;
  // Tomás mantiene los pies firmemente apoyados en el suelo igual que Nara (respiración en frames idle0/1)
  const spiritBob = (soul.id === 'tomas') ? 0 : Math.sin(BrotherNPC.animTime * 0.07) * 2;
  const sy = BrotherNPC.y - Game.camera.y - spiritBob;
  const dir = BrotherNPC.facing < 0 ? 'west' : 'east';

  // Sombra de contacto pixel-art limpia bajo los pies (sin óvalos borrosos)
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = 'rgba(13,20,29,0.52)';
  ctx.fillRect(Math.round(sx + BrotherNPC.w/2 - 9), Math.round(sy + BrotherNPC.h - 1), 18, 2);

  // Sprite pixel-art 64x64 unificado al estándar Nara v2
  const footY = sy + BrotherNPC.h;
  const cxNpc = sx + BrotherNPC.w / 2;
  if(typeof NPCRework !== 'undefined'){
    let pose = 'idle';
    if(soul.id === 'tomas'){
      if(BrotherNPC.state === 'talking' && Game.dialogueQueue && Game.dialogueIndex < Game.dialogueQueue.length){
        const curLine = Game.dialogueQueue[Game.dialogueIndex];
        const spk = String(curLine && curLine.speaker || '').toUpperCase();
        const txt = String(curLine && curLine.text || '').toLowerCase();
        if(spk.includes('TOMÁS') || spk.includes('TOMAS') || spk.includes('HERMANO')){
          pose = /culpa|miedo|duele|cuidado|difícil/.test(txt) ? 'worry' : 'talk';
        } else {
          pose = 'listen';
        }
      } else if(isPlayerNearBrother()){
        pose = (Game.brotherTalked && Game.brotherTalked[BrotherNPC.levelKey]) ? 'idle' : 'point';
      }
    }
    NPCRework.drawNPC(ctx, soul.id, cxNpc, footY, BrotherNPC.facing, BrotherNPC.animTime, Player.emotion, 1, pose);
  } else {
    const fi = Math.floor(BrotherNPC.animTime * BROTHER_PNG.fps) % BROTHER_PNG.frames;
    const img = BROTHER_PNG.getImage(dir, fi);
    if(img){
      const drawW = BROTHER_PNG.frameW, drawH = BROTHER_PNG.frameH;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, cxNpc - drawW/2, footY - drawH + 2, drawW, drawH);
    }
  }
  ctx.restore();

  // Indicador "E · HABLAR" + nombre del alma dentro de rango y sin diálogo activo
  if(BrotherNPC.state !== 'talking' && isPlayerNearBrother() && hasLineOfSight()){
    const cx = sx + BrotherNPC.w/2;
    const cy = sy - 44;
    const label = 'E · ' + soul.short;
    ctx.save();
    ctx.font = 'bold 9px Silkscreen, monospace';
    const tw = ctx.measureText(label).width;
    const bw = tw + 18, bh = 20;
    const bobY = cy + Math.sin(Game.time*0.1)*2;
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = '#0e131b';
    ctx.fillRect(cx - bw/2 + 1, bobY - bh + 1, bw, bh);
    ctx.fillStyle = '#182130';
    ctx.fillRect(cx - bw/2, bobY - bh, bw, bh);
    ctx.strokeStyle = soul.badge;
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - bw/2, bobY - bh, bw, bh);
    ctx.fillStyle = '#182130';
    ctx.beginPath();
    ctx.moveTo(cx-4, bobY); ctx.lineTo(cx+4, bobY); ctx.lineTo(cx, bobY+4);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = soul.badge;
    ctx.beginPath();
    ctx.moveTo(cx-4, bobY); ctx.lineTo(cx, bobY+4); ctx.lineTo(cx+4, bobY);
    ctx.stroke();
    ctx.fillStyle = '#f4c842';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('E', cx - bw/2 + 8, bobY - bh/2);
    ctx.fillStyle = '#e8ddc4';
    ctx.fillText(' · ' + soul.short, cx - bw/2 + 16, bobY - bh/2);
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
    if (fragRatio >= 1.0) fragCategory = 'complete';
    else if (fragRatio >= 0.67) fragCategory = 'high';
    else if (fragRatio >= 0.34) fragCategory = 'mid';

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
