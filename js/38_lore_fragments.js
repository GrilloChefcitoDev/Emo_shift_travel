/* ============================================================
   EMO-SHIFT TRAVEL v13.28+ — MÓDULO 38: FRAGMENTOS DE LORE AMBIENTAL
   ------------------------------------------------------------
   Sistema de storytelling ambiental: objetos coleccionables que
   revelan lore del mundo, historia de los personajes y contexto
   emocional sin interrumpir el flujo de juego.

   Diferencia con keepsakes:
   - Keepsakes: objetos fisicos personales (tiquete, cometa, pulsera)
   - Lore fragments: textos ambientales, notas, grabaciones, ecos
     que expanden la construccion del mundo

   Se activan con proximidad + tecla E (o auto al pasar cerca).
   Cada fragmento se lee una sola vez por partida pero persiste
   en el bestiario/archivo como entrada de lore descubierta.
   ============================================================ */
"use strict";

// Estado del sistema de lore fragments
const LoreFragments = {
  // Fragmentos activos en el nivel actual
  activeFragments: [],

  // Fragmentos descubiertos globalmente (persisten en save)
  discoveredFragments: {},

  // Inicializa el sistema (carga de saveGame)
  init() {
    if (Game.loreFragmentsData) {
      this.discoveredFragments = Game.loreFragmentsData;
    } else {
      this.discoveredFragments = {};
      Game.loreFragmentsData = this.discoveredFragments;
    }
  },

  // Registra un fragmento como descubierto
  registerDiscovery(fragmentId) {
    if (!this.discoveredFragments[fragmentId]) {
      this.discoveredFragments[fragmentId] = {
        discovered: true,
        discoveredLevel: Game.levelKey,
        discoveredTime: Game.time,
        readCount: 1
      };
      saveGame();
      // Toast sutil
      showToast('LORE DESCUBIERTO', 'Un fragmento de historia recuperado.', false);
    } else {
      this.discoveredFragments[fragmentId].readCount++;
    }
  },

  // Verifica si un fragmento ya fue descubierto
  isDiscovered(fragmentId) {
    return !!this.discoveredFragments[fragmentId]?.discovered;
  },

  // Obtiene todos los fragmentos descubiertos
  getDiscovered() {
    return Object.entries(this.discoveredFragments)
      .filter(([_, v]) => v.discovered)
      .map(([id, data]) => ({ id, ...data }));
  },

  // Cuenta total de fragmentos en el juego
  getTotalCount() {
    return Object.keys(LORE_FRAGMENT_CATALOG).length;
  },

  // Cuenta descubiertos
  getDiscoveredCount() {
    return Object.values(this.discoveredFragments).filter(f => f.discovered).length;
  },
};

// Catalogo de fragmentos de lore por nivel
// Cada fragmento tiene: id, nivel, posicion, trigger, texto, categoria
const LORE_FRAGMENT_CATALOG = {
  // L1 - Estacion inicial / vias del tren
  'L1_note_01': {
    id: 'L1_note_01',
    level: 'L1',
    x: 490, y: 378, // posicion calibrada a CFG.TILE = 28 (suelo alcanzable)
    trigger: 'proximity', // 'proximity' | 'interact' | 'auto'
    radius: 48,
    category: 'memory',
    title: 'Nota en el banco',
    text: [
      'La tinta esta borrosa por la humedad, pero se lee:',
      '"Manana salgo en el 7:15. Si no vuelvo a las 8,',
      'busca en el cajon de la izquierda. Ahi esta todo."',
      '',
      'No hay firma. La letra tiembla al final.'
    ],
    emotionHint: 'calma',
  },

  'L1_audio_01': {
    id: 'L1_audio_01',
    level: 'L1',
    x: 742, y: 378,
    trigger: 'proximity',
    radius: 60,
    category: 'audio',
    title: 'Grabadora de cinta',
    text: [
      '*Click* — "Nara, carino, son las 7:20."',
      '"Mama ya preparo el desayuno. Tu hermano..."',
      '"Tu hermano dice que te espera en la estacion."',
      '"No tardes, ¿vale? Te quiero." *Click*',
      '',
      'La cinta se enreda al rebobinar.'
    ],
    emotionHint: 'calma',
  },

  'L1_wall_01': {
    id: 'L1_wall_01',
    level: 'L1',
    x: 966, y: 378,
    trigger: 'interact',
    radius: 40,
    category: 'graffiti',
    title: 'Grafiti en el muro',
    text: [
      'Pintado con spray rojo, medio borrado por el tiempo:',
      '"LOS RECUERDOS NO PESAN',
      'HASTA QUE INTENTAS CARGARLOS"',
      '',
      'Debajo, con otra letra: "— Tomas, 2019"'
    ],
    emotionHint: 'ira',
  },

  // L4 - Azotea / charco
  'L4_photo_01': {
    id: 'L4_photo_01',
    level: 'L4',
    x: 322, y: 378,
    trigger: 'proximity',
    radius: 50,
    category: 'photo',
    title: 'Foto polaroid mojada',
    text: [
      'Una foto Polaroid medio disuelta por el agua.',
      'Se ven dos siluetas en una azotea, brazos abiertos',
      'hacia un charco que refleja el cielo.',
      'En el reverso, a boli: "Nuestro mar. 14/03"',
      '',
      'El charco de la azotea nunca se seco del todo.'
    ],
    emotionHint: 'calma',
  },

  'L4_note_01': {
    id: 'L4_note_01',
    level: 'L4',
    x: 826, y: 378,
    trigger: 'interact',
    radius: 35,
    category: 'note',
    title: 'Cuaderno abierto',
    text: [
      'Paginas arrancadas. Solo queda esta:',
      '"Calma no es ausencia de tormenta.',
      'Es saber que el agua siempre encuentra',
      'su nivel. Aunque tarde años."',
      '',
      'La letra es distinta a la de la nota de la estacion.'
    ],
    emotionHint: 'calma',
  },

  // L7 - Espejos / plataformas ocultas
  'L7_mirror_01': {
    id: 'L7_mirror_01',
    level: 'L7',
    x: 406, y: 350,
    trigger: 'proximity',
    radius: 55,
    category: 'mirror',
    title: 'Espejo agrietado',
    text: [
      'Tu reflejo no parpadea cuando tu lo haces.',
      'En el cristal, una grieta dibuja una linea',
      'que divide la imagen en dos:',
      'un lado sonrie, el otro llora.',
      '',
      'Cuando giras la cabeza, el reflejo se queda quieto.'
    ],
    emotionHint: 'miedo',
  },

  'L7_recording_01': {
    id: 'L7_recording_01',
    level: 'L7',
    x: 1106, y: 350,
    trigger: 'interact',
    radius: 45,
    category: 'audio',
    title: 'Mensaje de voz antiguo',
    text: [
      '*Bip* — "Hola, soy yo. Otra vez."',
      '"Sabes que no contesto. Sabes que no se que decir."',
      '"Pero queria que supieras que... que lo intento."',
      '"Cada dia. Lo intento."',
      '"Aunque no lo parezca. Aunque no lo digas."',
      '"Te quiero. *Bip* — Mensaje borrado."'
    ],
    emotionHint: 'calma',
  },

  // L10 - Viento / doble salto
  'L10_ribbon_01': {
    id: 'L10_ribbon_01',
    level: 'L10',
    x: 602, y: 350,
    trigger: 'proximity',
    radius: 50,
    category: 'object',
    title: 'Cinta atada a la barandilla',
    text: [
      'Una cinta azul, desgastada por el viento.',
      'Se mueve con cada rafaga, como si quisiera volar.',
      'Tiene un nudo que ya no se puede desatar.',
      'En el extremo, escrito con rotulador:',
      '"Para cuando necesites un segundo salto"',
      '',
      'El viento la hace danzar. No se rompe.'
    ],
    emotionHint: 'alegria',
  },

  'L10_ticket_01': {
    id: 'L10_ticket_01',
    level: 'L10',
    x: 1218, y: 350,
    trigger: 'interact',
    radius: 40,
    category: 'ticket',
    title: 'Billete de ida',
    text: [
      'Billete sencillo. Fecha: ayer.',
      'Origen: Estacion Central. Destino: [BORRADO]',
      'En el dorso, a lapiz:',
      '"Solo ida. La vuelta se decide al llegar."',
      '',
      'El destino esta borrado a proposito.'
    ],
    emotionHint: 'miedo',
  },

  // L13 - Deposito / valvulas
  'L13_valve_01': {
    id: 'L13_valve_01',
    level: 'L13',
    x: 518, y: 322,
    trigger: 'interact',
    radius: 35,
    category: 'mechanism',
    title: 'Valvula principal',
    text: [
      'Girar la valvula libera vapor con un silbido bajo.',
      'En el metal, grabado de fabrica:',
      '"PRESION MAX: 120 PSI',
      'NO FORZAR — EL VAPOR BUSCA SU CAMINO"',
      '',
      'Alguien tallo debajo, a navaja:',
      '"A veces el camino duele. Dejalo salir."'
    ],
    emotionHint: 'ira',
  },

  'L13_log_01': {
    id: 'L13_log_01',
    level: 'L13',
    x: 882, y: 322,
    trigger: 'proximity',
    radius: 60,
    category: 'log',
    title: 'Registro de mantenimiento',
    text: [
      'Hoja suelta en un portapapeles oxidado:',
      '"15/03 — Valvula 3: fuga contenida.',
      '16/03 — Valvula 3: fuga recurrente.',
      '17/03 — Valvula 3: no se cierra del todo.',
      '18/03 — Deje de revisar. El vapor sale solo.',
      'A veces lo mejor es no forzar el cierre."',
      '',
      'Firmado con iniciales: T.'
    ],
    emotionHint: 'calma',
  },

  // L15 - Jardines / resortes
  'L15_flower_01': {
    id: 'L15_flower_01',
    level: 'L15',
    x: 406, y: 350,
    trigger: 'proximity',
    radius: 45,
    category: 'nature',
    title: 'Flor entre grietas',
    text: [
      'Una sola flor crece en el cemento agrietado.',
      'Petalos blancos, centro amarillo. Fragil.',
      'A su lado, una etiqueta de vivero marchita:',
      '"Resistente a sequia. Florece en adversidad.',
      'No requiere cuidados especiales."',
      '',
      'Nadie la planto. Nadie la riega. Sigue ahi.'
    ],
    emotionHint: 'alegria',
  },

  'L15_spring_01': {
    id: 'L15_spring_01',
    level: 'L15',
    x: 1078, y: 322,
    trigger: 'interact',
    radius: 40,
    category: 'mechanism',
    title: 'Resorte antiguo',
    text: [
      'Un resorte industrial, oxidado pero funcional.',
      'Tiene una pegatina: "PROTOTIPO — NO USAR"',
      'Debajo, escrito a mano:',
      '"El primer salto duele. El segundo vuela.',
      'El tercero... el tercero es para volver a casa."',
      '',
      'Al presionarlo, rebota con un *boing* suave.'
    ],
    emotionHint: 'alegria',
  },

  // L16 - Jardines profundos / raices
  'L16_root_01': {
    id: 'L16_root_01',
    level: 'L16',
    x: 322, y: 378,
    trigger: 'proximity',
    radius: 55,
    category: 'nature',
    title: 'Raiz expuesta',
    text: [
      'Una raiz gruesa rompe el suelo, buscando luz.',
      'Tiene un corte limpio, hecho con sierra.',
      'En la corteza, iniciales grabadas hace anos:',
      '"N + T"',
      '',
      'La savia que mana huele a tierra y a lluvia.'
    ],
    emotionHint: 'calma',
  },

  'L16_diary_01': {
    id: 'L16_diary_01',
    level: 'L16',
    x: 1162, y: 322,
    trigger: 'interact',
    radius: 45,
    category: 'diary',
    title: 'Diario medio quemado',
    text: [
      'Paginas chamuscadas. Solo se lee lo ultimo:',
      '"Hoy me di cuenta de que no la protegi.',
      'La protegi de la caida, si. Pero no de la verdad.',
      'Y la verdad... la verdad era que yo tambien',
      'tenia miedo. Miedo de que ella viera',
      'que su hermano mayor no tiene respuestas."',
      '',
      'El resto es ceniza.'
    ],
    emotionHint: 'miedo',
  },

  // Niveles secretos / alternativos
  'L21_secret_01': {
    id: 'L21_secret_01',
    level: 'L21',
    x: 518, y: 350,
    trigger: 'proximity',
    radius: 60,
    category: 'secret',
    title: 'Carta nunca enviada',
    text: [
      'Sobre amarillo, sin sello, sin direccion.',
      '"Querido Tomas:',
      'Te escribi esta carta hace tres anos.',
      'La guarde en el cajon de la izquierda.',
      'Todavia esta ahi. Todavia no la envie.',
      'Ahora se que nunca la leeras.',
      'Y esta bien. Yo ya la lei por los dos."',
      '',
      'Firmado: Nara'
    ],
    emotionHint: 'calma',
  },

  'L22_water_01': {
    id: 'L22_water_01',
    level: 'L22',
    x: 406, y: 350,
    trigger: 'interact',
    radius: 40,
    category: 'water',
    title: 'Botella con mensaje',
    text: [
      'Botella de vidrio verde, tapón de corcho.',
      'Dentro, un papel enrollado. Al sacarlo:',
      '"El agua recuerda todo lo que toca.',
      'Los vasos que bebiste. Las lagrimas que caíste.',
      'La lluvia en la azotea. El charco que no secamos.',
      'Si bebes de esta botella, recuerdas conmigo."',
      '',
      'El papel se deshace al aire. El agua se evapora.'
    ],
    emotionHint: 'calma',
  },

  'L23_spring_01': {
    id: 'L23_spring_01',
    level: 'L23',
    x: 602, y: 322,
    trigger: 'proximity',
    radius: 50,
    category: 'mechanism',
    title: 'Catapulta casera',
    text: [
      'Madera, gomas elasticas, un cubo de plastico.',
      'Escrito en el cubo con rotulador permanente:',
      '"PARA LANZAR RECUERDOS LEJOS',
      '(O PARA VOLVER A ELLOS)"',
      '',
      'Al pisar el cubo, la madera chasquea.',
      'No lanza nada. Solo hace *boing*.'
    ],
    emotionHint: 'alegria',
  },

  'L24_mirror_01': {
    id: 'L24_mirror_01',
    level: 'L24',
    x: 826, y: 350,
    trigger: 'interact',
    radius: 45,
    category: 'mirror',
    title: 'Espejo sin marco',
    text: [
      'Un espejo flotando en la nada. Sin marco. Sin soporte.',
      'Tu reflejo te mira. Parpadea cuando tu parpadeas.',
      'Pero su fondo no es el nivel. Es tu habitacion.',
      'Tu cama. Tu escritorio. La silla vacia al lado.',
      'Y en la silla, una silueta que no es tuya.',
      '',
      'El espejo se empana. Escribe solo: "PRONTO"'
    ],
    emotionHint: 'miedo',
  },
};

// Genera los fragmentos activos para el nivel actual
function spawnLoreFragmentsForLevel(levelKey) {
  LoreFragments.activeFragments = [];

  for (const [id, fragment] of Object.entries(LORE_FRAGMENT_CATALOG)) {
    if (fragment.level !== levelKey) continue;

    // No spawnear si ya fue descubierto en esta partida
    if (LoreFragments.isDiscovered(id)) continue;

    LoreFragments.activeFragments.push({
      ...fragment,
      x: fragment.x,
      y: fragment.y,
      discovered: false,
      pulseTimer: 0,
      showPrompt: false,
    });
  }
}

// Update de fragmentos activos
function updateLoreFragments() {
  if (!Player || Player.dead) return;

  for (const fragment of LoreFragments.activeFragments) {
    if (fragment.discovered) continue;

    fragment.pulseTimer++;

    const dx = (Player.x + Player.w/2) - fragment.x;
    const dy = (Player.y + Player.h/2) - fragment.y;
    const dist = Math.sqrt(dx*dx + dy*dy);

    // Detectar proximidad
    const inRange = dist < fragment.radius;

    // Trigger por proximidad
    if (inRange && fragment.trigger === 'proximity') {
      discoverLoreFragment(fragment);
    }

    // Trigger por interaccion (tecla E)
    if (inRange && fragment.trigger === 'interact') {
      fragment.showPrompt = true;
      // La interaccion real se maneja en input handler
    } else {
      fragment.showPrompt = false;
    }

    // Trigger auto (al pasar por encima)
    if (inRange && fragment.trigger === 'auto' && dist < 24) {
      discoverLoreFragment(fragment);
    }
  }

  // Limpiar fragmentos descubiertos
  LoreFragments.activeFragments = LoreFragments.activeFragments.filter(f => !f.discovered);
}

// Descubre un fragmento y muestra su contenido
function discoverLoreFragment(fragment) {
  if (fragment.discovered) return;

  fragment.discovered = true;
  LoreFragments.registerDiscovery(fragment.id);

  // Mostrar UI de lectura
  showLoreFragmentUI(fragment);
}

// Muestra la UI de lectura del fragmento
function showLoreFragmentUI(fragment) {
  // Crear overlay temporal
  const overlay = document.createElement('div');
  overlay.id = 'loreFragmentOverlay';
  overlay.style.cssText = `
    position: fixed; top: 0; left: 0; width: 100%; height: 100%;
    background: rgba(10, 14, 20, 0.92); z-index: 1000;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    font-family: 'Silkscreen', monospace; color: #e8ddc4;
  `;

  const emotionColor = EMOTION_INFO[fragment.emotionHint]?.glow || '#f4c842';

  overlay.innerHTML = `
    <div style="max-width: 700px; padding: 40px; text-align: center;">
      <div style="font-size: 14px; color: ${emotionColor}; margin-bottom: 8px; letter-spacing: 2px;">
        ${fragment.category.toUpperCase()} — ${fragment.title}
      </div>
      <div style="width: 100px; height: 2px; background: ${emotionColor}; margin: 0 auto 24px;"></div>
      <div style="font-size: 13px; line-height: 1.8; color: #b8b8c8; white-space: pre-line; text-align: left;">
${fragment.text.join('\n')}
      </div>
      <div style="margin-top: 32px; font-size: 11px; color: #6a6a7a;">
        [ESPACIO / ENTER / CLICK para continuar]
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  // Auto-cerrar con tecla o click
  const closeHandler = (e) => {
    if (e.type === 'click' || e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
      document.body.removeChild(overlay);
      document.removeEventListener('keydown', closeHandler);
      overlay.removeEventListener('click', closeHandler);
    }
  };
  document.addEventListener('keydown', closeHandler);
  overlay.addEventListener('click', closeHandler);
}

// Render de fragmentos activos (indicadores visuales)
function drawLoreFragments() {
  for (const fragment of LoreFragments.activeFragments) {
    if (fragment.discovered) continue;

    const sx = fragment.x - Game.camera.x;
    const sy = fragment.y - Game.camera.y;

    // Solo dibujar si esta cerca de la pantalla
    if (sx < -100 || sx > CFG.VIEW_W + 100 || sy < -100 || sy > CFG.VIEW_H + 100) continue;

    const pulse = Math.sin(fragment.pulseTimer * 0.08) * 0.5 + 0.5;
    const emotionColor = EMOTION_INFO[fragment.emotionHint]?.glow || '#f4c842';

    ctx.save();

    // Particulas ambientales
    if (!Game.settings.reduceFx && fragment.pulseTimer % 30 === 0) {
      spawnParticle(fragment.x, fragment.y - 20, emotionColor, {
        spread: 0.5, life: 40, size: 2, gravity: -0.03, upward: 0.6
      });
    }

    // Sombra suave en el suelo bajo la nota
    const bob = Math.sin(fragment.pulseTimer * 0.08) * 3;
    const ny = sy - 8 + bob;
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = '#090d14';
    ctx.beginPath();
    ctx.ellipse(sx, sy + 10, 10, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Halo tibio discreto para legibilidad sobre fondos nocturnos
    ctx.globalAlpha = 0.14 + pulse * 0.12;
    ctx.fillStyle = emotionColor;
    ctx.beginPath();
    ctx.arc(sx, ny, 15 + pulse * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Sprite pixel-art de nota / papel / fragmento / carta sellada (sin diamantes ni triángulos)
    const noteVariant = (typeof PixelArtPack !== 'undefined')
      ? PixelArtPack.noteVariantForLoreCategory(fragment.category)
      : 'common';
    if (typeof PixelArtPack !== 'undefined') {
      PixelArtPack.drawNote(ctx, sx, ny, noteVariant, emotionColor, fragment.showPrompt ? 1.65 : 1.45, !!fragment.showPrompt);
    }

    // Prompt de interaccion
    if (fragment.showPrompt) {
      ctx.globalAlpha = 0.94;
      ctx.fillStyle = '#121822';
      ctx.font = 'bold 9px Silkscreen, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const label = 'E · LEER NOTA';
      const tw = ctx.measureText(label).width;
      const bw = tw + 16, bh = 20;
      const py = ny - 20;

      ctx.fillRect(sx - bw/2, py - bh, bw, bh);
      ctx.strokeStyle = '#dfbf7b';
      ctx.lineWidth = 1;
      ctx.strokeRect(sx - bw/2, py - bh, bw, bh);

      ctx.fillStyle = '#f4c842';
      ctx.fillText('E', sx - bw/2 + 8, py - bh/2);
      ctx.fillStyle = '#efe2c6';
      ctx.fillText(' · LEER NOTA', sx - bw/2 + 16, py - bh/2);
    }

    ctx.restore();
  }
}

// Manejo de input para interaccion con fragmentos
function handleLoreFragmentInput(key) {
  if (key !== 'KeyE') return false;

  for (const fragment of LoreFragments.activeFragments) {
    if (fragment.discovered) continue;
    if (!fragment.showPrompt) continue;
    if (fragment.trigger !== 'interact') continue;

    discoverLoreFragment(fragment);
    return true;
  }

  return false;
}

// Obtiene fragmentos descubiertos para mostrar en UI (bestiario, archivo, etc.)
function getDiscoveredLoreForUI() {
  return LoreFragments.getDiscovered().map(f => {
    const catalog = LORE_FRAGMENT_CATALOG[f.id];
    return {
      id: f.id,
      title: catalog?.title || f.id,
      category: catalog?.category || 'unknown',
      level: catalog?.level || '?',
      emotionHint: catalog?.emotionHint || 'neutral',
      discoveredTime: f.discoveredTime,
      readCount: f.readCount,
    };
  });
}

// Inicializacion
LoreFragments.init();

// Exportar
window.LoreFragments = LoreFragments;
window.spawnLoreFragmentsForLevel = spawnLoreFragmentsForLevel;
window.updateLoreFragments = updateLoreFragments;
window.drawLoreFragments = drawLoreFragments;
window.handleLoreFragmentInput = handleLoreFragmentInput;
window.getDiscoveredLoreForUI = getDiscoveredLoreForUI;
window.discoverLoreFragment = discoverLoreFragment;
window.showLoreFragmentUI = showLoreFragmentUI;