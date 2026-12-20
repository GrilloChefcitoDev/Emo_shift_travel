/* ============================================================
   EMO-SHIFT TRAVEL v13.27+ — MÓDULO 37: BESTIARIO / ENCICLOPEDIA
   ------------------------------------------------------------
   Sistema de descubrimiento y visualización de lore de enemigos.

   Funciones:
   - Registro de encuentros (al ver o derrotar enemigos)
   - UI de bestiario accesible desde menú/pausa
   - Pistas de fragmentos contextuales cerca de spawns
   - Reactividad emocional: comportamiento de enemigos cambia según emoción activa
   ============================================================ */
"use strict";

// Estado del bestiario
const Bestiary = {
  // Especies descubiertas: { speciesKey: { seen: true, defeated: count, firstSeenLevel: 'L1', fragmentsRevealed: [] } }
  entries: {},

  // Pistas de fragmentos activas en el nivel actual
  activeHints: [],

  // Inicializa el bestiario (carga de saveGame)
  init() {
    if (Game.bestiaryData) {
      this.entries = Game.bestiaryData;
    } else {
      this.entries = {};
      Game.bestiaryData = this.entries;
    }
  },

  // Registra un encuentro con una especie
  registerEncounter(speciesKey, levelKey) {
    if (!ENEMY_LORE[speciesKey]) return;

    if (!this.entries[speciesKey]) {
      this.entries[speciesKey] = {
        seen: true,
        defeated: 0,
        firstSeenLevel: levelKey || Game.levelKey,
        fragmentsRevealed: [],
        emotionalReactionsObserved: {}
      };
      this._onNewEntry(speciesKey);
    } else {
      this.entries[speciesKey].seen = true;
    }
    saveGame();
  },

  // Registra una derrota
  registerDefeat(speciesKey) {
    if (this.entries[speciesKey]) {
      this.entries[speciesKey].defeated++;
      saveGame();
    }
  },

  // Registra reacción emocional observada
  registerEmotionalReaction(speciesKey, emotion) {
    if (this.entries[speciesKey]) {
      if (!this.entries[speciesKey].emotionalReactionsObserved[emotion]) {
        this.entries[speciesKey].emotionalReactionsObserved[emotion] = 0;
      }
      this.entries[speciesKey].emotionalReactionsObserved[emotion]++;
      saveGame();
    }
  },

  // Revela un fragmento asociado a la especie
  revealFragment(speciesKey, fragmentId) {
    if (this.entries[speciesKey] && !this.entries[speciesKey].fragmentsRevealed.includes(fragmentId)) {
      this.entries[speciesKey].fragmentsRevealed.push(fragmentId);
      saveGame();
    }
  },

  // Callback cuando se descubre una nueva entrada
  _onNewEntry(speciesKey) {
    const lore = ENEMY_LORE[speciesKey];
    if (lore) {
      showToast('NUEVA ENTRADA BESTIARIO', lore.displayName, true);
      // Generar pista de fragmento en el nivel actual
      this.spawnFragmentHint(speciesKey);
    }
  },

  // Genera una pista de fragmento cerca del jugador para la especie
  spawnFragmentHint(speciesKey) {
    const lore = ENEMY_LORE[speciesKey];
    if (!lore) return;

    // Buscar enemigos de esta especie en pantalla para poner la pista cerca
    // Usamos Game.echoes que es el array real de enemigos en el juego
    const enemiesOfType = Game.echoes.filter(e => e.variant === speciesKey && e.alive);
    if (enemiesOfType.length === 0) return;

    // Elegir uno al azar y poner pista cerca
    const target = enemiesOfType[Math.floor(Math.random() * enemiesOfType.length)];
    const hint = getEnemyFragmentHint(speciesKey, Player.emotion);

    this.activeHints.push({
      species: speciesKey,
      x: target.x + (Math.random() - 0.5) * 80,
      y: target.y - 40,
      text: hint,
      timer: 300, // 5 segundos a 60fps
      alpha: 1
    });
  },

  // Actualiza pistas activas
  updateHints() {
    for (let i = this.activeHints.length - 1; i >= 0; i--) {
      const hint = this.activeHints[i];
      hint.timer--;
      hint.alpha = Math.min(1, hint.timer / 60); // fade in/out
      hint.y -= 0.15; // flota suave hacia arriba

      if (hint.timer <= 0) {
        this.activeHints.splice(i, 1);
      }
    }

    // Posibilidad de generar pista espontánea cerca de enemigos no descubiertos
    if (Math.random() < 0.001) { // ~1 cada 1.6 segundos
      const undiscoveredEnemies = Game.echoes.filter(e =>
        e.alive && ENEMY_LORE[e.variant] && !this.entries[e.variant]?.seen
      );
      if (undiscoveredEnemies.length > 0) {
        const target = undiscoveredEnemies[Math.floor(Math.random() * undiscoveredEnemies.length)];
        this.spawnFragmentHint(target.variant);
      }
    }
  },

  // Dibuja las pistas de fragmentos activas
  drawHints() {
    for (const hint of this.activeHints) {
      const sx = hint.x - Game.camera.x;
      const sy = hint.y - Game.camera.y;

      // Solo dibujar si está en pantalla
      if (sx < -100 || sx > CFG.VIEW_W + 100 || sy < -50 || sy > CFG.VIEW_H + 50) continue;

      ctx.save();
      ctx.globalAlpha = hint.alpha * 0.85;
      ctx.font = '10px Silkscreen';
      ctx.textAlign = 'center';

      const lines = this._wrapText(hint.text, 280);
      const lineH = 14;
      const totalH = lines.length * lineH;
      const startY = sy - totalH / 2;

      // Fondo
      const maxW = Math.max(...lines.map(l => ctx.measureText(l).width));
      const pad = 10;
      ctx.fillStyle = '#0a0e14';
      ctx.globalAlpha = hint.alpha * 0.75;
      ctx.fillRect(sx - maxW/2 - pad, startY - 4, maxW + pad*2, totalH + 8);

      // Borde decorativo según especie
      const lore = ENEMY_LORE[hint.species];
      if (lore) {
        ctx.strokeStyle = lore.emotionalResonance === 'IRA' ? '#e0684a' :
                          (lore.emotionalResonance === 'CALMA' || lore.emotionalResonance === 'TRISTEZA') ? '#6fb3a9' :
                          lore.emotionalResonance === 'MIEDO' ? '#9c8ac4' :
                          '#c9b86e';
        ctx.lineWidth = 1;
        ctx.globalAlpha = hint.alpha * 0.9;
        ctx.strokeRect(sx - maxW/2 - pad, startY - 4, maxW + pad*2, totalH + 8);
      }

      // Texto
      ctx.globalAlpha = hint.alpha;
      ctx.fillStyle = '#e8ddc4';
      lines.forEach((line, i) => {
        ctx.fillText(line, sx, startY + i * lineH);
      });

      // Icono de fragmento
      ctx.globalAlpha = hint.alpha;
      ctx.fillStyle = '#f4c842';
      ctx.beginPath();
      ctx.moveTo(sx, sy + totalH/2 + 6);
      ctx.lineTo(sx - 4, sy + totalH/2 + 14);
      ctx.lineTo(sx + 4, sy + totalH/2 + 14);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
  },

  _wrapText(text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine + (currentLine ? ' ' : '') + word;
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) lines.push(currentLine);
    return lines;
  },

  // Verifica si una especie está descubierta
  isDiscovered(speciesKey) {
    return !!this.entries[speciesKey]?.seen;
  },

  // Obtiene entrada completa
  getEntry(speciesKey) {
    return this.entries[speciesKey] || null;
  },

  // Obtiene todas las entradas descubiertas
  getDiscoveredEntries() {
    return Object.entries(this.entries).filter(([_, v]) => v.seen);
  },

  // Cuenta total de especies
  getTotalSpeciesCount() {
    return Object.keys(ENEMY_LORE).length;
  },

  // Cuenta descubiertas
  getDiscoveredCount() {
    return Object.values(this.entries).filter(e => e.seen).length;
  }
};

// ============================================================
// REACTIVIDAD EMOCIONAL DE ENEMIGOS
// Modifica comportamiento según emoción activa de Nara
// ============================================================

function applyEmotionalReactivity(enemy, def) {
  const lore = ENEMY_LORE[enemy.variant];
  if (!lore) return;

  // Use Player.emotion (P1) as the active emotion for reactivity
  // In co-op, we use P1's emotion as the primary driver
  const normEm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace('tristeza', 'calma');
  const activeEmotion = normEm(Player.emotion);
  const resonance = normEm(lore.emotionalResonance);
  const counter = normEm(lore.emotionalCounter);

  // Registrar reacción observada
  if (activeEmotion === resonance || activeEmotion === counter) {
    Bestiary.registerEmotionalReaction(enemy.variant, activeEmotion);
  }

  // Modificadores de comportamiento
  let speedMul = 1.0;
  let behaviorChange = null;

  if (activeEmotion === resonance) {
    // Resonancia: enemigo se fortalece/cambia comportamiento
    switch (enemy.variant) {
      case 'brasita':
        speedMul = 1.5; // Cargan más rápido
        behaviorChange = 'enraged';
        break;
      case 'gotita':
        behaviorChange = 'coalesce'; // Se agrupan en charcos
        break;
      case 'voltio':
        behaviorChange = 'reveal'; // Revelan plataformas ocultas
        break;
      case 'petalo':
        behaviorChange = 'bloom'; // Florecen instantáneamente
        break;
      case 'ferrus':
        speedMul = 1.4; // Cargan más rápido y lejos
        behaviorChange = 'overcharge';
        break;
      case 'hueso':
        behaviorChange = 'descend'; // Descienden y muestran hitbox
        break;
      case 'ratico':
        behaviorChange = 'frenzy'; // Corren en círculos caóticos
        break;
      case 'farolin':
        behaviorChange = 'intensify'; // Luz más intensa, revela secretos
        break;
    }
  } else if (activeEmotion === counter) {
    // Contrarresto: enemigo se debilita/cambia comportamiento
    switch (enemy.variant) {
      case 'brasita':
        speedMul = 0.4; // Ralentizan mucho, humean azul
        behaviorChange = 'calmed';
        break;
      case 'gotita':
        behaviorChange = 'evaporate'; // Se vuelven intangibles
        break;
      case 'voltio':
        behaviorChange = 'scatter'; // Se dispersan en chispas, caen al suelo
        break;
      case 'petalo':
        behaviorChange = 'retract'; // Se encogen, se puede pasar entre raíces
        break;
      case 'ferrus':
        speedMul = 0.3; // Se enfrían, armadura se contrae, escalables
        behaviorChange = 'cooled';
        break;
      case 'hueso':
        behaviorChange = 'dissolve'; // Se disuelven en polvo, dejan fragmento
        break;
      case 'ratico':
        behaviorChange = 'freeze'; // Se paralizan, vulnerables
        break;
      case 'farolin':
        behaviorChange = 'extinguish'; // Se apagan, se acurrucan, amortiguan caídas
        break;
    }
  }

  // Aplicar multiplicador de velocidad
  if (def.speedMul) {
    enemy._emotionalSpeedMul = speedMul;
  }

  // Guardar cambio de comportamiento para que la IA lo use
  enemy._emotionalBehavior = behaviorChange;

  // Efectos visuales según estado emocional
  enemy._emotionalVisualState = activeEmotion === resonance ? 'resonance' :
                                activeEmotion === counter ? 'countered' : 'neutral';
}

// Función para obtener multiplicador de velocidad emocional
function getEmotionalSpeedMul(enemy) {
  return enemy._emotionalSpeedMul || 1.0;
}

// Función para obtener estado de comportamiento emocional
function getEmotionalBehavior(enemy) {
  return enemy._emotionalBehavior || null;
}

// Función para obtener estado visual emocional
function getEmotionalVisualState(enemy) {
  return enemy._emotionalVisualState || 'neutral';
}

// ============================================================
// UI DEL BESTIARIO — Panel accesible desde menú/pausa
// ============================================================

let bestiaryOpen = false;
let bestiarySelectedSpecies = null;
let bestiaryScroll = 0;

function toggleBestiary() {
  bestiaryOpen = !bestiaryOpen;
  if (bestiaryOpen) {
    const discoveredKeys = Object.keys(ENEMY_LORE).filter(k => Bestiary.entries[k]?.seen);
    bestiarySelectedSpecies = discoveredKeys[0] || null;
    bestiaryScroll = 0;
    Game._prevStateForBestiary = Game.state;
    Game.state = 'bestiary';
  } else {
    const prev = Game._prevStateForBestiary || 'menu';
    Game._prevStateForBestiary = null;
    Game.state = prev;
    if (prev === 'menu' && typeof showMainMenu === 'function') {
      showMainMenu();
    } else if (prev === 'paused') {
      const ps = document.getElementById('pauseScreen');
      if (ps) ps.classList.add('show');
    }
  }
}

function drawBestiaryUI() {
  if (!bestiaryOpen) return;

  const panelW = 720;
  const panelH = 480;
  const panelX = (CFG.VIEW_W - panelW) / 2;
  const panelY = (CFG.VIEW_H - panelH) / 2;

  ctx.save();

  // Fondo semitransparente
  ctx.fillStyle = 'rgba(10, 14, 20, 0.95)';
  ctx.fillRect(0, 0, CFG.VIEW_W, CFG.VIEW_H);

  // Panel principal
  ctx.fillStyle = '#12181f';
  ctx.fillRect(panelX, panelY, panelW, panelH);
  ctx.strokeStyle = '#e8ddc4';
  ctx.lineWidth = 2;
  ctx.strokeRect(panelX, panelY, panelW, panelH);

  // Título
  ctx.fillStyle = '#f4c842';
  ctx.font = 'bold 18px Silkscreen';
  ctx.textAlign = 'center';
  ctx.fillText('BESTIARIO DE RECUERDOS', CFG.VIEW_W / 2, panelY + 30);

  // Progreso
  const discovered = Bestiary.getDiscoveredCount();
  const total = Bestiary.getTotalSpeciesCount();
  ctx.fillStyle = '#e8ddc4';
  ctx.font = '11px Silkscreen';
  ctx.fillText(`${discovered} / ${total} especies documentadas`, CFG.VIEW_W / 2, panelY + 50);

  // Barra de progreso
  const barW = 400, barH = 8;
  const barX = (CFG.VIEW_W - barW) / 2;
  const barY = panelY + 58;
  ctx.fillStyle = '#0a0e14';
  ctx.fillRect(barX, barY, barW, barH);
  ctx.fillStyle = '#6fb3a9';
  ctx.fillRect(barX, barY, barW * (discovered / total), barH);
  ctx.strokeStyle = '#e8ddc4';
  ctx.lineWidth = 1;
  ctx.strokeRect(barX, barY, barW, barH);

  // Lista de especies (izquierda)
  const listX = panelX + 20;
  const listY = panelY + 80;
  const listW = 280;
  const listH = panelH - 110;

  const speciesKeys = Object.keys(ENEMY_LORE);
  const entryH = 36;
  const visibleEntries = Math.floor(listH / entryH);

  // Fondo lista
  ctx.fillStyle = '#0a0e14';
  ctx.fillRect(listX, listY, listW, listH);
  ctx.strokeStyle = '#2a3440';
  ctx.strokeRect(listX, listY, listW, listH);

  speciesKeys.forEach((key, index) => {
    const entry = Bestiary.entries[key];
    const discovered = !!entry?.seen;
    const y = listY + 4 + (index - bestiaryScroll) * entryH;

    if (y < listY + 4 || y > listY + listH - entryH - 4) return;

    const lore = ENEMY_LORE[key];
    const isSelected = bestiarySelectedSpecies === key;

    // Fondo de selección
    if (isSelected) {
      ctx.fillStyle = '#1a2430';
      ctx.fillRect(listX + 2, y, listW - 4, entryH - 2);
    }

    // Icono de color emocional
    const emotionColor = lore.emotionalResonance === 'IRA' ? '#e0684a' :
                         (lore.emotionalResonance === 'CALMA' || lore.emotionalResonance === 'TRISTEZA') ? '#6fb3a9' :
                         lore.emotionalResonance === 'MIEDO' ? '#9c8ac4' : '#c9b86e';

    ctx.fillStyle = discovered ? emotionColor : '#3a3a4a';
    ctx.fillRect(listX + 8, y + 6, 24, 24);

    // Nombre
    ctx.fillStyle = discovered ? '#e8ddc4' : '#5a5a6a';
    ctx.font = 'bold 10px Silkscreen';
    ctx.textAlign = 'left';
    const displayName = discovered ? lore.displayName.split(' — ')[0] : '???';
    ctx.fillText(displayName, listX + 40, y + 18);

    // Contador de derrotas
    if (discovered && entry.defeated > 0) {
      ctx.fillStyle = '#f4c842';
      ctx.font = '9px Silkscreen';
      ctx.fillText(`✦ ${entry.defeated}`, listX + 40, y + 30);
    }

    // Indicador de descubrimiento
    if (!discovered) {
      ctx.fillStyle = '#5a5a6a';
      ctx.font = '9px Silkscreen';
      ctx.fillText('NO DESCUBIERTO', listX + 40, y + 30);
    }
  });

  // Detalle de especie seleccionada (derecha)
  if (bestiarySelectedSpecies) {
    drawBestiaryDetail(panelX + listW + 30, listY, panelW - listW - 60, listH);
  } else {
    // Mensaje de "selecciona una especie"
    const detailX = panelX + listW + 30;
    const detailY = listY + 40;
    ctx.fillStyle = '#6a6a7a';
    ctx.font = '11px Silkscreen';
    ctx.textAlign = 'center';
    ctx.fillText('SELECCIONA UNA ESPECIE', detailX + (panelW - listW - 60)/2, detailY);
    ctx.fillText('PARA VER SU HISTORIA', detailX + (panelW - listW - 60)/2, detailY + 20);
  }

  // Instrucciones
  ctx.fillStyle = '#6a6a7a';
  ctx.font = '9px Silkscreen';
  ctx.textAlign = 'center';
  ctx.fillText('↑↓ NAVEGAR · ENTER VER DETALLE · ESC CERRAR', CFG.VIEW_W / 2, panelY + panelH - 15);

  ctx.restore();
}

function drawBestiaryDetail(x, y, w, h) {
  const lore = ENEMY_LORE[bestiarySelectedSpecies];
  const entry = Bestiary.entries[bestiarySelectedSpecies];
  if (!lore || !entry) return;

  let curY = y + 10;

  // Nombre completo
  ctx.fillStyle = '#f4c842';
  ctx.font = 'bold 14px Silkscreen';
  ctx.textAlign = 'left';
  ctx.fillText(lore.displayName, x, curY);
  curY += 24;

  // Emoción resonante
  const emotionColor = lore.emotionalResonance === 'IRA' ? '#e0684a' :
                       (lore.emotionalResonance === 'CALMA' || lore.emotionalResonance === 'TRISTEZA') ? '#6fb3a9' :
                       lore.emotionalResonance === 'MIEDO' ? '#9c8ac4' : '#c9b86e';

  ctx.fillStyle = emotionColor;
  ctx.font = '10px Silkscreen';
  ctx.fillText(`RESONANCIA: ${lore.emotionalResonance}`, x, curY);
  curY += 18;

  ctx.fillStyle = '#c9b86e';
  ctx.fillText(`CONTRARRESTADO POR: ${lore.emotionalCounter}`, x, curY);
  curY += 24;

  // Origen
  ctx.fillStyle = '#e8ddc4';
  ctx.font = '10px Silkscreen';
  ctx.fillText('ORIGEN:', x, curY);
  curY += 16;

  const originLines = wrapTextForUI(lore.originMemory, w - 20);
  ctx.fillStyle = '#b8b8c8';
  ctx.font = '9px Silkscreen';
  originLines.forEach(line => {
    ctx.fillText(line, x, curY);
    curY += 13;
  });
  curY += 8;

  // Historia
  ctx.fillStyle = '#e8ddc4';
  ctx.font = '10px Silkscreen';
  ctx.fillText('HISTORIA:', x, curY);
  curY += 16;

  const storyLines = wrapTextForUI(lore.backstory, w - 20);
  ctx.fillStyle = '#b8b8c8';
  ctx.font = '9px Silkscreen';
  storyLines.forEach(line => {
    ctx.fillText(line, x, curY);
    curY += 13;
  });
  curY += 8;

  // Comportamiento
  ctx.fillStyle = '#e8ddc4';
  ctx.font = '10px Silkscreen';
  ctx.fillText('COMPORTAMIENTO:', x, curY);
  curY += 16;

  const behaviorLines = wrapTextForUI(lore.behaviorQuirk, w - 20);
  ctx.fillStyle = '#b8b8c8';
  ctx.font = '9px Silkscreen';
  behaviorLines.forEach(line => {
    ctx.fillText(line, x, curY);
    curY += 13;
  });
  curY += 8;

  // Pista visual
  ctx.fillStyle = '#e8ddc4';
  ctx.font = '10px Silkscreen';
  ctx.fillText('SEÑAL VISUAL:', x, curY);
  curY += 16;

  const visualLines = wrapTextForUI(lore.visualTell, w - 20);
  ctx.fillStyle = '#b8b8c8';
  ctx.font = '9px Silkscreen';
  visualLines.forEach(line => {
    ctx.fillText(line, x, curY);
    curY += 13;
  });
  curY += 8;

  // Consejo
  ctx.fillStyle = '#e0684a';
  ctx.font = '10px Silkscreen';
  ctx.fillText('CONSEJO:', x, curY);
  curY += 16;

  const tipLines = wrapTextForUI(lore.encounterTip, w - 20);
  ctx.fillStyle = '#d8a878';
  ctx.font = '9px Silkscreen';
  tipLines.forEach(line => {
    ctx.fillText(line, x, curY);
    curY += 13;
  });

  // Stats abajo
  curY = y + h - 50;
  ctx.fillStyle = '#6a6a7a';
  ctx.font = '9px Silkscreen';
  ctx.fillText(`Derrotados: ${entry.defeated}  |  Primer encuentro: ${entry.firstSeenLevel}`, x, curY);
  curY += 14;

  if (Object.keys(entry.emotionalReactionsObserved).length > 0) {
    ctx.fillText('Reacciones observadas:', x, curY);
    curY += 14;
    Object.entries(entry.emotionalReactionsObserved).forEach(([em, count]) => {
      const color = em === 'ira' ? '#e0684a' : em === 'calma' ? '#6fb3a9' : em === 'miedo' ? '#9c8ac4' : '#c9b86e';
      ctx.fillStyle = color;
      ctx.fillText(`  ${em.toUpperCase()}: ${count} veces`, x, curY);
      curY += 12;
    });
  }
}

function wrapTextForUI(text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let currentLine = '';
  ctx.save();
  ctx.font = '9px Silkscreen';
  for (const word of words) {
    const testLine = currentLine + (currentLine ? ' ' : '') + word;
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) lines.push(currentLine);
  ctx.restore();
  return lines;
}

// Manejo de input del bestiario
function handleBestiaryInput(key) {
  if (!bestiaryOpen) return false;

  const speciesKeys = Object.keys(ENEMY_LORE);
  const discoveredKeys = speciesKeys.filter(k => Bestiary.entries[k]?.seen);
  const k = String(key || '');

  switch (k) {
    case 'ArrowUp':
    case 'arrowup':
    case 'KeyW':
    case 'w':
      if (bestiarySelectedSpecies) {
        const idx = speciesKeys.indexOf(bestiarySelectedSpecies);
        let newIdx = idx - 1;
        while (newIdx >= 0 && !Bestiary.entries[speciesKeys[newIdx]]?.seen) newIdx--;
        if (newIdx >= 0) {
          bestiarySelectedSpecies = speciesKeys[newIdx];
          if (newIdx < bestiaryScroll) bestiaryScroll = newIdx;
        }
      } else if (discoveredKeys.length > 0) {
        bestiarySelectedSpecies = discoveredKeys[0];
      }
      return true;

    case 'ArrowDown':
    case 'arrowdown':
    case 'KeyS':
    case 's':
      if (bestiarySelectedSpecies) {
        const idx = speciesKeys.indexOf(bestiarySelectedSpecies);
        let newIdx = idx + 1;
        while (newIdx < speciesKeys.length && !Bestiary.entries[speciesKeys[newIdx]]?.seen) newIdx++;
        if (newIdx < speciesKeys.length) {
          bestiarySelectedSpecies = speciesKeys[newIdx];
          const visibleEntries = Math.floor(370 / 36);
          if (newIdx >= bestiaryScroll + visibleEntries) bestiaryScroll = newIdx - visibleEntries + 1;
        }
      } else if (discoveredKeys.length > 0) {
        bestiarySelectedSpecies = discoveredKeys[0];
      }
      return true;

    case 'Enter':
    case 'enter':
    case 'Space':
    case ' ':
      return true;

    case 'Escape':
    case 'escape':
      toggleBestiary();
      return true;
  }
  return false;
}

// Inicialización automática
Bestiary.init();

// Exportar funciones públicas
window.Bestiary = Bestiary;
window.toggleBestiary = toggleBestiary;
window.drawBestiaryUI = drawBestiaryUI;
window.handleBestiaryInput = handleBestiaryInput;
window.applyEmotionalReactivity = applyEmotionalReactivity;
window.getEmotionalSpeedMul = getEmotionalSpeedMul;
window.getEmotionalBehavior = getEmotionalBehavior;
window.getEmotionalVisualState = getEmotionalVisualState;