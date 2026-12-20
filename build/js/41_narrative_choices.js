/* ============================================================
   EMO-SHIFT TRAVEL — MÓDULO 41: DECISIONES, INTERLUDIOS Y DIARIO
   ------------------------------------------------------------
   Canon oficial confirmado:
   • Tomás real está vivo y hospitalizado recibiendo atención profesional
     tras una crisis que puso su vida en peligro; Nara espera noticias.
   • El Andén Cero es el mundo interior de Nara; la figura que la acompaña
     es el Recuerdo de Tomás (proyección subjetiva de memoria).
   • Decisiones con consecuencias reales que moldean diálogos y los
     3 finales jugables (A: Regresar, B: Umbral, C: Frecuencia Verdadera).
   ============================================================ */
"use strict";

// ---- INTERLUDIOS BREVES DEL HOSPITAL REAL (entre actos) ----
const HOSPITAL_INTERLUDES = {
  L3: {
    id: 'after_L3',
    title: 'INTERLUDIO · SALA DE ESPERA',
    lines: [
      { speaker:'NARRADOR', text:'Afuera del Andén Cero llueve despacio sobre el estacionamiento del hospital. Nara sostiene el reproductor tibio entre las manos.' },
      { speaker:'MAMÁ', text:'"La doctora acaba de pasar, hija. Tomás sigue estable y descansando. Tómate este té caliente antes de volver a escuchar tu cinta."' },
      { speaker:'NARA', text:'"Gracias, mamá. Cuando cierro los ojos siento que todavía tengo muchas cosas pendientes que ordenar antes de entrar a hablar con él."' },
    ],
  },
  L6: {
    id: 'after_L6',
    title: 'INTERLUDIO · PASILLO DE LA TARDE',
    lines: [
      { speaker:'NARRADOR', text:'La lámpara del pasillo parpadea suave. Nara apoya la espalda contra la pared fría mientras la cara A de la cinta se detiene con un clic.' },
      { speaker:'NARA', text:'"En casa casi nunca preguntábamos cómo estaba el otro. Creíamos que aguantar en silencio era protegerse."' },
      { speaker:'NARA', text:'"Aquí en el hospital nadie me obliga a fingir que todo estuvo bien. Puedo dar la vuelta al casete y seguir buscando mi propia respuesta."' },
    ],
  },
  L9: {
    id: 'after_L9',
    title: 'INTERLUDIO · CARA B DE LA CINTA',
    lines: [
      { speaker:'NARRADOR', text:'Una enfermera anuncia que el horario de visita abrirá al amanecer. Tomás continúa bajo cuidado profesional, fuera de peligro inmediato.' },
      { speaker:'NARA', text:'"El Recuerdo de Tomás allá adentro me acompañó cuando tenía miedo, pero no es él. El Tomás real está detrás de esa puerta."' },
      { speaker:'NARA', text:'"Antes de cruzarla necesito terminar este último tramo y decidir qué quiero llevar conmigo."' },
    ],
  },
};

// ---- DECISIONES NARRATIVAS CLAVE ----
const NARRATIVE_DECISIONS = {
  L6: {
    id: 'umbral_perdones',
    kicker: 'DECISIÓN EN EL UMBRAL · DON AURELIO',
    prompt: '¿Qué eliges hacer con las heridas que nadie te pidió perdón por causar?',
    context: 'Don Aurelio, el relojero del andén, te mira en silencio mientras el vapor se disipa.',
    options: [
      {
        id: 'limites',
        title: 'Reconocer el dolor y poner límites',
        desc: 'No justifica lo que pasó, pero me permite seguir sin cargar con la culpa ajena.',
        reply: 'Don Aurelio asiente: "Nombrar un límite es el primer paso para que el pasado deje de dirigir tus pasos."',
      },
      {
        id: 'tiempo',
        title: 'Darme tiempo antes de decidir',
        desc: 'Todavía duele demasiado para responder hoy; necesito caminar un poco más.',
        reply: 'Don Aurelio sonríe con calma: "En el Andén Cero nadie está obligado a perdonar a la fuerza."',
      },
    ],
  },
  L9: {
    id: 'umbral_memoria',
    kicker: 'DECISIÓN EN EL ESPEJO · LIRA',
    prompt: '¿Recordar los momentos felices con Tomás traiciona lo difícil que viviste?',
    context: 'Lira sostiene su farol frente a los fragmentos del Espejo Roto.',
    options: [
      {
        id: 'convivir',
        title: 'Pueden convivir ambos recuerdos',
        desc: 'Lo bueno no borra lo malo, pero tampoco quiero perder la música ni las risas que sí fueron reales.',
        reply: 'Lira ilumina el andén: "Entonces la cinta no te engaña: te recuerda quién eres completa."',
      },
      {
        id: 'cautela',
        title: 'Conservarlos con cautela',
        desc: 'Aún tengo miedo de volver a salir lastimada si abro la puerta demasiado rápido.',
        reply: 'Lira baja el farol despacio: "Cuidarte también es una forma de querer seguir viva."',
      },
    ],
  },
};

const SOUL_PROFILES = {
  tomas: {
    name: 'Proyección de Tomás',
    role: 'Memoria afectiva en El Andén Cero',
    desc: 'Construida por el subconsciente de Nara a partir de recuerdos y cariño hacia su hermano. No es el Tomás real del hospital ni conoce lo que sucede allá afuera.',
  },
  relojero: {
    name: 'Don Aurelio · El Relojero',
    role: 'Alma perdida del Acueducto',
    desc: 'Se quedó detenido esperando una disculpa que nunca llegó. Acompaña a Nara en las preguntas sobre límites y el derecho a no perdonar a la fuerza.',
  },
  lira: {
    name: 'Lira · La Niña del Farol',
    role: 'Alma perdida del Archivo',
    desc: 'Guarda un farol tibio por miedo a que soltar el dolor signifique olvidar a quienes amó.',
  },
  maquinista: {
    name: 'El Maquinista Silencioso',
    role: 'Guardián del Umbral Final',
    desc: 'Custodia las señales entre memorias y respeta la decisión que aguarda después de La Voz Original.',
  },
  carmen: {
    name: 'Doña Carmen · Objetos Perdidos',
    role: 'Cuidadora del Refugio Central (L1 / L20)',
    desc: 'Atiende el quiosco de cosas perdidas y robadas. Escucha con calma sin exigir explicaciones ni prometer arreglos mágicos.',
  },
  mateo: {
    name: 'Mateo · Coleccionista de Boletos',
    role: 'Viajero sin casa fija (L4 / L10)',
    desc: 'Creció cambiando de hogares sin padres presentes. Usa humor seco y guarda boletos de los lugares donde sí fue tratado con respeto.',
  },
  beto: {
    name: 'Beto · Técnico de Casetes',
    role: 'Reparador en el Mirador (L7 / L20)',
    desc: 'Aprendió a desconfiar tras años de promesas rotas y abusos de confianza en casa. Solo baja la guardia cuando alguien respeta su ritmo.',
  },
};

// ---- ADVERTENCIA DE CONTENIDO SENSIBLE (SECCIÓN 7.4) ----
function showContentWarning(onContinue){
  hideAllOverlays();
  Game.state = 'paused';
  let panel = document.getElementById('contentWarningOverlay');
  if(!panel){
    panel = document.createElement('div');
    panel.id = 'contentWarningOverlay';
    panel.className = 'overlay choice-overlay';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    document.getElementById('gameContainer').appendChild(panel);
  }
  const softChecked = Game.settings && Game.settings.softenIntenseScenes ? ' checked' : '';
  const skipChecked = Game.settings && Game.settings.skipSeenCinematics ? ' checked' : '';
  panel.innerHTML =
    '<div class="choice-shell cw-shell">' +
      '<div class="choice-kicker">AVISO DE CONTENIDO · CUIDADO DEL JUGADOR</div>' +
      '<h1>TEMAS SENSIBLES EN ESTA HISTORIA</h1>' +
      '<p class="choice-context">EMO-SHIFT TRAVEL aborda con respeto experiencias difíciles como inestabilidad familiar, silencios en casa y la hospitalización de un ser querido tras una crisis grave. No contiene violencia gráfica ni culpa a la protagonista.</p>' +
      '<div class="cw-toggles">' +
        '<label class="cw-toggle"><input type="checkbox" id="cwSoften"' + softChecked + '><span>Suavizar escenas intensas (reduce referencias directas)</span></label>' +
        '<label class="cw-toggle"><input type="checkbox" id="cwSkipSeen"' + skipChecked + '><span>Omitir automáticamente escenas ya vistas</span></label>' +
      '</div>' +
      '<p class="cw-note">Puedes saltar cualquier cinemática con [ESC] en todo momento sin perder tu progreso.</p>' +
      '<div class="cw-actions">' +
        '<button type="button" class="btn focused" id="btnAcceptCW">ENTENDIDO · CONTINUAR</button>' +
        '<button type="button" class="btn secondary" id="btnBackCW">VOLVER AL MENÚ</button>' +
      '</div>' +
    '</div>';
  panel.querySelector('#btnAcceptCW').addEventListener('click', () => {
    Game.settings.softenIntenseScenes = !!panel.querySelector('#cwSoften').checked;
    Game.settings.skipSeenCinematics = !!panel.querySelector('#cwSkipSeen').checked;
    Game.contentWarningAccepted = true;
    saveGame();
    panel.classList.remove('show');
    Audio.playUi('confirm');
    if(onContinue) onContinue();
  });
  panel.querySelector('#btnBackCW').addEventListener('click', () => {
    panel.classList.remove('show');
    Audio.playUi('back');
    showMainMenu();
  });
  panel.classList.add('show');
}
window.showContentWarning = showContentWarning;

function canUnlockSecretEndingC(){
  const secretsDone = ['S1','S2','S3','S4','S5','S6'].filter(k => (Game.completedLevels || []).includes(k)).length;
  const routesDone = ['L13','L14','L17','L18','L22','L23'].filter(k => (Game.completedLevels || []).includes(k)).length;
  const soulsCount = Object.keys(Game.soulsMet || {}).length;
  const decisionsCount = Object.keys(Game.decisions || {}).length;
  const keepsakes = (Game.keepsakesFound || []).length;
  // Surge de relaciones, recuerdos, secretos y decisiones — no requiere 100 % de coleccionables
  return (secretsDone >= 1 && (soulsCount >= 2 || decisionsCount >= 1))
      || (routesDone >= 2 && soulsCount >= 2)
      || (keepsakes >= 4 && decisionsCount >= 2);
}

function showNarrativeChoiceModal(config, onPicked){
  hideAllOverlays();
  Game.state = 'paused';
  let panel = document.getElementById('choiceOverlay');
  if(!panel){
    panel = document.createElement('div');
    panel.id = 'choiceOverlay';
    panel.className = 'overlay choice-overlay';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    document.getElementById('gameContainer').appendChild(panel);
  }
  panel.innerHTML = '';
  const box = document.createElement('div');
  box.className = 'choice-shell';
  const kicker = document.createElement('div');
  kicker.className = 'choice-kicker';
  kicker.textContent = config.kicker || 'DECISIÓN';
  const h1 = document.createElement('h1');
  h1.textContent = config.prompt;
  const ctx = document.createElement('p');
  ctx.className = 'choice-context';
  ctx.textContent = config.context || '';
  const list = document.createElement('div');
  list.className = 'choice-options';

  const buttons = [];
  config.options.forEach(opt => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice-card' + (opt.secret ? ' secret-choice' : '') + (opt.locked ? ' locked' : '');
    btn.disabled = !!opt.locked;
    btn.innerHTML =
      '<span class="choice-card-title"></span>' +
      '<span class="choice-card-desc"></span>';
    btn.querySelector('.choice-card-title').textContent = opt.title;
    btn.querySelector('.choice-card-desc').textContent = opt.desc;
    btn.addEventListener('click', () => {
      if(opt.locked) return;
      Audio.sfx('menuSelect');
      if(config.id){
        if(!Game.decisions) Game.decisions = {};
        Game.decisions[config.id] = opt.id;
      }
      if(typeof recordNarrativeLog === 'function'){
        recordNarrativeLog('DECISIÓN · NARA', opt.title + ' — ' + opt.desc, config.id || 'DECISIÓN');
      }
      saveGame();
      panel.classList.remove('show');
      if(opt.reply && typeof showToast === 'function'){
        showToast('DECISIÓN REGISTRADA', opt.reply, true);
      }
      if(onPicked) onPicked(opt);
    });
    list.appendChild(btn);
    if(!opt.locked) buttons.push(btn);
  });

  box.append(kicker, h1, ctx, list);
  panel.appendChild(box);
  panel.classList.add('show');
  if(buttons[0]) requestAnimationFrame(() => buttons[0].focus({ preventScroll: true }));
}

function maybeRunHospitalInterludeAndDecision(levelKey, doneCallback){
  const interlude = HOSPITAL_INTERLUDES[levelKey];
  const decision = NARRATIVE_DECISIONS[levelKey];
  const runDecision = () => {
    if(decision && !(Game.decisions && Game.decisions[decision.id])){
      showNarrativeChoiceModal(decision, () => doneCallback());
    } else {
      doneCallback();
    }
  };
  if(interlude && !(Game.hospitalInterludesSeen && Game.hospitalInterludesSeen[interlude.id])){
    if(!Game.hospitalInterludesSeen) Game.hospitalInterludesSeen = {};
    Game.hospitalInterludesSeen[interlude.id] = true;
    interlude.lines.forEach(l => {
      if(typeof recordNarrativeLog === 'function') recordNarrativeLog(l.speaker, l.text, interlude.title);
    });
    saveGame();
    showCinematic(
      interlude.lines.map(l => ({ ...l, scene: 'hospital' })),
      runDecision,
      { interlude: interlude.id }
    );
  } else {
    runDecision();
  }
}

function openFinalThresholdDecision(onEndingSelected){
  const secretUnlocked = canUnlockSecretEndingC();
  showNarrativeChoiceModal({
    id: 'decision_final',
    kicker: 'EL UMBRAL DE LA MAÑANA · DECISIÓN FINAL',
    prompt: 'La música de Tomás suena con claridad al otro lado. ¿Qué eliges hacer?',
    context: 'El Andén Cero no te obliga ni te juzga. Tu camino, las almas que escuchaste y tus decisiones te trajeron hasta aquí.',
    options: [
      {
        id: 'A',
        title: 'A · Volver a la sala de espera con voz propia',
        desc: 'Salir del Andén Cero hacia el hospital real, visitar al Tomás real y afrontar la reconstrucción paso a paso sin promesas mágicas.',
      },
      {
        id: 'B',
        title: 'B · Permanecer un poco más en el umbral',
        desc: 'Aceptar que todavía quedan preguntas y heridas por ordenar y darte una pausa honesta antes de cruzar.',
      },
      {
        id: 'C',
        secret: true,
        locked: !secretUnlocked,
        title: secretUnlocked
          ? 'C · [SECRETO] Sintonizar la Frecuencia Verdadera'
          : 'C · [BLOQUEADO] Sintonizar la Frecuencia Verdadera',
        desc: secretUnlocked
          ? 'Reconciliar tus recuerdos sin forzar el perdón, despedirte de la proyección en paz y acompañar al Tomás real con límites claros.'
          : 'Descubre al menos un nivel secreto o dos rutas alternas y escucha a las almas perdidas del andén para abrir este desenlace.',
      },
    ],
  }, opt => {
    if(onEndingSelected) onEndingSelected(opt.id);
  });
}

// ---- DIARIO DE RECUERDOS, ALMAS Y DECISIONES ----
function showJournalScreen(){
  hideAllOverlays();
  let screen = document.getElementById('journalScreen');
  if(!screen){
    screen = document.createElement('div');
    screen.id = 'journalScreen';
    screen.className = 'overlay journal-overlay';
    screen.setAttribute('role', 'dialog');
    screen.setAttribute('aria-modal', 'true');
    document.getElementById('gameContainer').appendChild(screen);
  }
  const soulsHtml = Object.entries(SOUL_PROFILES).map(([id, s]) => {
    const met = Boolean(Game.soulsMet && Game.soulsMet[id]) || (id === 'tomas' && Object.keys(Game.brotherTalked || {}).length > 0);
    const portHtml = met
      ? '<img class="journal-portrait" src="assets/portraits/npc_' + id + '.png" alt="">'
      : '<div class="journal-portrait locked-port">?</div>';
    return '<div class="journal-card' + (met ? ' met' : ' locked') + '">' +
      '<div class="journal-card-head">' + portHtml + '<div class="journal-card-meta">' +
      '<strong>' + (met ? s.name : '??? · Alma por encontrar') + '</strong>' +
      '<small>' + (met ? s.role : 'Explora los andenes y habla con [E]') + '</small>' +
      '</div></div>' +
      '<p>' + (met ? s.desc : 'Aún no has escuchado su historia en el Andén Cero.') + '</p>' +
    '</div>';
  }).join('');

  const decEntries = Object.entries(Game.decisions || {});
  const decHtml = decEntries.length
    ? decEntries.map(([k, v]) => '<div class="journal-log-item"><strong>' + k.toUpperCase() + '</strong><span>Elección: ' + v + '</span></div>').join('')
    : '<p class="journal-empty">Aún no has tomado decisiones clave en el umbral.</p>';

  const logEntries = (Game.dialogueLog || []).slice(-12).reverse();
  const logHtml = logEntries.length
    ? logEntries.map(l => '<div class="journal-log-item"><strong>' + l.speaker + ' (' + (l.tag || '') + ')</strong><span>' + l.text + '</span></div>').join('')
    : '<p class="journal-empty">Las conversaciones importantes y los interludios del hospital aparecerán aquí.</p>';

  const endings = Game.stats?.endingsSeen || {};
  const endSummary = ['A','B','C'].map(e => '<span class="journal-end-pill' + (endings[e] ? ' seen' : '') + '">FINAL ' + e + (endings[e] ? ' ✓' : ' · —') + '</span>').join('');

  const unlockedMemKeys = Object.keys(Game.unlockedMemories || {}).filter(k => Game.unlockedMemories[k] && typeof MEMORIES_BY_LEVEL !== 'undefined' && MEMORIES_BY_LEVEL[k]);
  const memReplayHtml = unlockedMemKeys.length
    ? unlockedMemKeys.map(k => '<button type="button" class="btn small journal-mem-btn" data-mem-key="' + k + '">▶ ' + k + ' · ' + MEMORIES_BY_LEVEL[k].title + '</button>').join(' ')
    : '<p class="journal-empty">Completa estaciones con todos sus fragmentos para revisitar recuerdos aquí.</p>';

  screen.innerHTML =
    '<div class="journal-shell">' +
      '<header class="journal-head">' +
        '<div><h1>DIARIO DEL ANDÉN</h1><p>Almas encontradas, recuerdos recuperados y decisiones</p></div>' +
        '<button type="button" class="btn secondary" id="btnBackFromJournal">VOLVER [ESC]</button>' +
      '</header>' +
      '<div class="journal-endings">' + endSummary + '</div>' +
      '<div class="journal-body">' +
        '<section><h3>ALMAS DEL ANDÉN CERO</h3><div class="journal-grid">' + soulsHtml + '</div></section>' +
        '<section><h3>ARCHIVO DE RECUERDOS (REPETIBLES)</h3><div class="journal-mem-list">' + memReplayHtml + '</div></section>' +
        '<section><h3>DECISIONES REGISTRADAS</h3>' + decHtml + '</section>' +
        '<section><h3>REGISTRO DE CONVERSACIONES</h3>' + logHtml + '</section>' +
      '</div>' +
    '</div>';

  screen.querySelectorAll('.journal-mem-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const mk = btn.dataset.memKey;
      if(mk && typeof showMemoryCinematic === 'function'){
        screen.classList.remove('show');
        showMemoryCinematic(mk, () => {
          Game.state = 'menu';
          showJournalScreen();
        }, false);
      }
    });
  });

  screen.querySelector('#btnBackFromJournal').addEventListener('click', () => {
    Audio.playUi('back');
    showMainMenu();
  });
  screen.classList.add('show');
}
