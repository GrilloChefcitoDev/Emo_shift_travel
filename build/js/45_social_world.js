/* ============================================================
   EMO-SHIFT TRAVEL — MÓDULO 45: ZONAS SOCIALES, REFUGIOS Y VIDA
   ------------------------------------------------------------
   Aporta ritmo de exploración tranquilo y humanidad al Andén Cero:
     • 5 Refugios seguros integrados en L1, L4, L7, L10 y L20.
     • 3 nuevos habitantes con sprites propios (NPCRework), voz
       distinta, rutinas sutiles y diálogos reactivos al progreso:
         - Doña Carmen (Objetos Perdidos · L1, L20)
         - Mateo (Viajero sin padres · L4, L10)
         - Beto (Técnico de casetes · L7, L20)
     • Bancas de descanso (E · DESCANSAR: recupera vida y calma).
     • Criaturas ambientales pacíficas (polillas de farol y aves
       de papel) que dan vida a los refugios sin presión de combate.
   ============================================================ */
"use strict";

const SOCIAL_ZONES = {
  L1: {
    refugeName: 'REFUGIO DEL ANDÉN CENTRAL',
    benchTileX: 6,
    ambient: 'moths',
    npcs: [
      {
        id: 'carmen',
        name: 'DOÑA CARMEN',
        role: 'OBJETOS PERDIDOS',
        tileOffsetFromSpawn: 6,
        aura: '#e2b659',
        first: [
          { speaker: 'DOÑA CARMEN', text: 'Pasa sin apuro, muchacha. Aquí en el quiosco guardo lo que la gente perdió… o lo que alguien les quitó sin permiso.' },
          { speaker: 'NARA', text: '¿Aquí también se pierden cosas así?' },
          { speaker: 'DOÑA CARMEN', text: 'Llaves, cuadernos, ahorros escondidos, confianza. Cuando a uno le roban algo que cuidaba mucho, da rabia y cansa. No tienes que fingir que no importó.' },
          { speaker: 'DOÑA CARMEN', text: 'Toma estas estrellas que dejaron en el mostrador. Y si el camino te pesa, siéntate en la banca de al lado para recuperar el aliento.' },
        ],
        repeat: [
          { speaker: 'DOÑA CARMEN', text: 'Escuchar no arregla las cosas de golpe, Nara, pero al menos ya no cargas el peso a escondidas.' },
        ],
        rewardStars: 15,
      },
    ],
  },
  L4: {
    refugeName: 'PLAZA DE LAS MAREAS',
    benchTileX: 5,
    ambient: 'moths',
    npcs: [
      {
        id: 'mateo',
        name: 'MATEO',
        role: 'COLECCIONISTA DE BOLETOS',
        tileOffsetFromSpawn: 5,
        aura: '#6fb3a9',
        first: [
          { speaker: 'MATEO', text: '¿Tú también miras el agua antes de saltar? Buen instinto. Yo aprendí a revisar cada suelo nuevo antes de desempacar.' },
          { speaker: 'NARA', text: '¿Te mudaste muchas veces?' },
          { speaker: 'MATEO', text: 'Crecí sin mis padres, saltando entre casas prestadas. Cada vez que un lugar sí era amable conmigo, guardaba el boleto del bus para acordarme de que no todo el mundo es frío.' },
          { speaker: 'NARA', text: 'A veces cuesta creer que exista un sitio seguro.' },
          { speaker: 'MATEO', text: 'No te voy a dar discursos bonitos, pero sí un dato: aquí en la plaza no hay bichos. Respira y sigue cuando quieras.' },
        ],
        repeat: [
          { speaker: 'MATEO', text: 'Si nos volvemos a cruzar más arriba, te enseño mi boleto favorito. Cuídate, viajera.' },
        ],
      },
    ],
  },
  L7: {
    refugeName: 'MIRADOR DEL ARCHIVO',
    benchTileX: 5,
    ambient: 'moths',
    npcs: [
      {
        id: 'beto',
        name: 'BETO',
        role: 'TÉCNICO DE CASETES',
        tileOffsetFromSpawn: 5,
        aura: '#8f7ec4',
        first: [
          { speaker: 'BETO', text: 'Si vienes a pedirme un favor gratis o a decirme que "todo pasa por algo", ahórratelo. Ya escuché suficiente de eso afuera.' },
          { speaker: 'NARA', text: 'Solo vi que estabas arreglando una grabadora igual a la mía.' },
          { speaker: 'BETO', text: '…Perdón. En mi casa cada vez que alguien sonreía era para pedirme dinero o cobrarme algo que yo no debía. Cuesta bajar la guardia.' },
          { speaker: 'NARA', text: 'No tienes que confiar en mí hoy. Solo quería decirte que la cinta suena bien.' },
          { speaker: 'BETO', text: 'Gracias por no presionarme. Si encuentras notas en este tramo, léelas despacio; aquí el Miedo muestra puentes que nadie más ve.' },
        ],
        repeat: [
          { speaker: 'BETO', text: 'Cuidar tus límites no te hace mala persona, Nara. Me costó años entenderlo.' },
        ],
      },
    ],
  },
  L10: {
    refugeName: 'PATIO DE LAS BRISAS',
    benchTileX: 5,
    ambient: 'birds',
    npcs: [
      {
        id: 'mateo',
        name: 'MATEO',
        role: 'COLECCIONISTA DE BOLETOS',
        tileOffsetFromSpawn: 5,
        aura: '#ccb664',
        first: [
          { speaker: 'MATEO', text: '¡Ey, llegaste hasta las brisas! Sabía que no te ibas a quedar atrapada allá abajo.' },
          { speaker: 'NARA', text: '¿Cómo subiste sin doble salto?' },
          { speaker: 'MATEO', text: 'Paciencia y atajos de estación. Oye… gracias por escucharme sin lástima en la plaza. Cuando creces sin padres, casi nadie te escucha como a una persona normal.' },
          { speaker: 'MATEO', text: 'Aprovecha la Alegría en las corrientes de aquí arriba. Se siente bien despegar un rato.' },
        ],
        repeat: [
          { speaker: 'MATEO', text: 'Mira esas aves de papel. A veces descansar en un patio tranquilo vale tanto como cualquier salto.' },
        ],
      },
    ],
  },
  L20: {
    refugeName: 'SALA DE ESPERA · REFUGIO',
    benchTileX: 6,
    ambient: 'birds',
    npcs: [
      {
        id: 'carmen',
        name: 'DOÑA CARMEN',
        role: 'OBJETOS PERDIDOS',
        tileOffsetFromSpawn: 4,
        aura: '#e2b659',
        first: [
          { speaker: 'DOÑA CARMEN', text: 'Qué alegría verte llegar tan lejos, Nara. Beto y yo trajimos café tibio para el último tramo.' },
          { speaker: 'NARA', text: 'Ya casi llego al final del andén, pero todavía tengo dudas.' },
          { speaker: 'DOÑA CARMEN', text: 'Tener dudas no te quita valor. Lo que decidas tras esa puerta será tuyo, y nadie tiene derecho a juzgarte.' },
        ],
        repeat: [
          { speaker: 'DOÑA CARMEN', text: 'La banca está libre siempre que necesites respirar.' },
        ],
      },
      {
        id: 'beto',
        name: 'BETO',
        role: 'TÉCNICO DE CASETES',
        tileOffsetFromSpawn: 8,
        aura: '#8f7ec4',
        first: [
          { speaker: 'BETO', text: 'Limpié el cabezal de la señal para que la cinta no se corte cerca de la puerta final.' },
          { speaker: 'NARA', text: 'Gracias, Beto. De verdad.' },
          { speaker: 'BETO', text: 'A veces aparecen personas con las que sí se puede hablar sin miedo a que te cobren después. Me alegra haberte cruzado.' },
        ],
        repeat: [
          { speaker: 'BETO', text: 'Pase lo que pase al final, recuerda que tu voz vale.' },
        ],
      },
    ],
  },
};

const SocialWorld = {
  activeZone: null,
  npcs: [],
  bench: null,
  creatures: [],
  bannerTimer: 0,
  restCooldown: 0,

  _findGroundY(data, tx) {
    const col = Math.max(2, Math.min((data[0]?.length || 30) - 3, tx));
    for (let y = data.length - 2; y >= 3; y--) {
      if (data[y][col] === '#' && data[y - 1][col] !== '#' && data[y - 2][col] !== '#') {
        return y * CFG.TILE;
      }
    }
    return null;
  },

  initForLevel(levelKey) {
    this.activeZone = SOCIAL_ZONES[levelKey] || null;
    this.npcs = [];
    this.bench = null;
    this.creatures = [];
    this.bannerTimer = 0;
    this.restCooldown = 0;
    if (!this.activeZone || !Game.currentLevel || !Game.currentLevel.data) return;

    const data = Game.currentLevel.data;
    const spawnTileX = Math.max(2, Math.floor((Player.respawnX || 84) / CFG.TILE));

    // Banca de descanso en suelo seguro cercano al inicio
    const btx = spawnTileX + (this.activeZone.benchTileX || 5) - 2;
    const bGround = this._findGroundY(data, btx);
    if (bGround !== null) {
      this.bench = { x: btx * CFG.TILE, y: bGround, w: 42, h: 18 };
    }

    // Habitantes del refugio colocados sobre suelo verificado (evitando solapar a BrotherNPC)
    for (const cfg of this.activeZone.npcs) {
      let ntx = spawnTileX + cfg.tileOffsetFromSpawn;
      if (typeof BrotherNPC !== 'undefined' && BrotherNPC.active) {
        const bTile = Math.floor(BrotherNPC.x / CFG.TILE);
        if (Math.abs(ntx - bTile) < 3) ntx = Math.max(3, bTile - 4);
      }
      const groundY = this._findGroundY(data, ntx);
      if (groundY === null) continue;
      this.npcs.push({
        ...cfg,
        x: ntx * CFG.TILE + 5,
        y: groundY - 30,
        w: 18,
        h: 30,
        facing: -1,
        animTime: Math.floor(Math.random() * 60),
      });
    }

    // Criaturas ambientales pacíficas (polillas de farol / aves de papel)
    const count = this.activeZone.ambient === 'birds' ? 4 : 6;
    for (let i = 0; i < count; i++) {
      this.creatures.push({
        kind: this.activeZone.ambient,
        baseX: (spawnTileX + 2 + i * 4) * CFG.TILE,
        baseY: (bGround || 360) - 48 - (i % 3) * 26,
        phase: i * 1.4,
        speed: this.activeZone.ambient === 'birds' ? 0.45 : 0.04,
      });
    }
    this.bannerTimer = 170;
  },

  update() {
    if (!this.activeZone) return;
    const regionBannerBusy = (typeof CinematicDirector !== 'undefined' && !!CinematicDirector.regionBanner);
    if (this.bannerTimer > 0 && !regionBannerBusy) this.bannerTimer--;
    if (this.restCooldown > 0) this.restCooldown--;
    for (const npc of this.npcs) {
      npc.animTime++;
      const dx = (Player.x + Player.w / 2) - (npc.x + npc.w / 2);
      if (Math.abs(dx) < 96) npc.facing = dx < 0 ? -1 : 1;
    }
    for (const c of this.creatures) {
      c.phase += c.kind === 'birds' ? 0.03 : 0.05;
    }
  },

  _nearNpc(npc) {
    const dx = (Player.x + Player.w / 2) - (npc.x + npc.w / 2);
    const dy = (Player.y + Player.h / 2) - (npc.y + npc.h / 2);
    return Math.abs(dx) < 62 && Math.abs(dy) < 48;
  },

  _nearBench() {
    if (!this.bench) return false;
    const dx = (Player.x + Player.w / 2) - (this.bench.x + this.bench.w / 2);
    const dy = (Player.y + Player.h) - this.bench.y;
    return Math.abs(dx) < 44 && Math.abs(dy) < 36;
  },

  tryInteract() {
    if (!this.activeZone || Game.state !== 'playing') return false;

    // 1. Prioridad: hablar con habitante cercano
    for (const npc of this.npcs) {
      if (!this._nearNpc(npc)) continue;
      if (!Game.socialTalked) Game.socialTalked = {};
      if (!Game.soulsMet) Game.soulsMet = {};
      const key = Game.levelKey + ':' + npc.id;
      const count = Game.socialTalked[key] || 0;
      const lines = (count > 0 && npc.repeat) ? npc.repeat : npc.first;
      Game.socialTalked[key] = count + 1;
      Game.soulsMet[npc.id] = true;

      if (count === 0 && npc.rewardStars) {
        Game.memoryPoints = (Game.memoryPoints || 0) + npc.rewardStars;
        if (typeof updateHeartStarsHUD === 'function') updateHeartStarsHUD(true);
        showToast(npc.name, '+' + npc.rewardStars + ' ★ Estrellas Corazón', true);
      }
      lines.forEach(l => {
        if (typeof recordNarrativeLog === 'function') recordNarrativeLog(l.speaker, l.text, this.activeZone.refugeName);
      });
      Game.dialogueQueue = lines.map(l => ({ speaker: l.speaker, text: l.text }));
      Game.dialogueIndex = 0;
      Game._prevState = 'playing';
      Game.state = 'dialogue';
      saveGame();
      if (typeof showNextDialogueLine === 'function') showNextDialogueLine();
      Audio.sfx('menu');
      return true;
    }

    // 2. Descansar en la banca del refugio (cura + respiro)
    if (this._nearBench() && this.restCooldown <= 0) {
      this.restCooldown = 90;
      if (Player.hp < Player.maxHp) {
        Player.hp = Math.min(Player.maxHp, Player.hp + 1);
        if (typeof updateHpBar === 'function') updateHpBar();
        showToast('DESCANSO EN EL REFUGIO', 'Recuperaste 1 corazón. El andén respira contigo.', true);
      } else {
        showToast('DESCANSO EN EL REFUGIO', 'Tomas aire un momento mientras suena la cinta.', false);
      }
      Audio.sfx('checkpoint');
      for (let i = 0; i < 12; i++) {
        spawnParticle(this.bench.x + 20, this.bench.y - 12, '#f0d79a', { spread: 1.4, life: 28, size: 2, gravity: -0.04, upward: 0.7 });
      }
      return true;
    }
    return false;
  },

  draw() {
    if (!this.activeZone) return;
    const camX = Game.camera.x, camY = Game.camera.y;

    // 1. Banca analógica de estación
    if (this.bench) {
      const bx = Math.round(this.bench.x - camX);
      const by = Math.round(this.bench.y - camY);
      if (bx > -80 && bx < CFG.VIEW_W + 80) {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        // Respaldo y tablas de madera oscura + ribete de latón
        ctx.fillStyle = '#141824';
        ctx.fillRect(bx, by - 16, 42, 16);
        ctx.fillStyle = '#5c4636';
        ctx.fillRect(bx + 2, by - 14, 38, 4);
        ctx.fillStyle = '#735844';
        ctx.fillRect(bx + 2, by - 9, 38, 4);
        ctx.fillStyle = '#c9a45c';
        ctx.fillRect(bx + 2, by - 14, 38, 1);
        ctx.fillRect(bx + 4, by - 5, 3, 5);
        ctx.fillRect(bx + 35, by - 5, 3, 5);
        if (this._nearBench() && Game.state === 'playing') {
          this._drawPrompt(bx + 21, by - 26, 'E · DESCANSAR', '#f0d79a');
        }
        ctx.restore();
      }
    }

    // 2. Habitantes sociales con sprites 64x64 unificados al estándar Nara v2 (sin halos ovalados)
    for (const npc of this.npcs) {
      const sx = npc.x - camX;
      const sy = npc.y - camY;
      if (sx < -60 || sx > CFG.VIEW_W + 60) continue;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = 'rgba(13,20,29,0.52)';
      ctx.fillRect(Math.round(sx + npc.w / 2 - 9), Math.round(sy + npc.h - 1), 18, 2);
      if (typeof NPCRework !== 'undefined') {
        NPCRework.drawNPC(ctx, npc.id, sx + npc.w / 2, sy + npc.h, npc.facing, npc.animTime, Player.emotion);
      }
      if (this._nearNpc(npc) && Game.state === 'playing') {
        this._drawPrompt(sx + npc.w / 2, sy - 16, 'E · ' + npc.name, npc.aura);
      }
      ctx.restore();
    }

    // 3. Criaturas ambientales pacíficas
    ctx.save();
    for (const c of this.creatures) {
      const cx = Math.round(c.baseX + Math.sin(c.phase) * (c.kind === 'birds' ? 54 : 18) - camX);
      const cy = Math.round(c.baseY + Math.cos(c.phase * 1.4) * (c.kind === 'birds' ? 12 : 8) - camY);
      if (cx < -20 || cx > CFG.VIEW_W + 20) continue;
      if (c.kind === 'birds') {
        const wing = Math.sin(c.phase * 5) > 0 ? -2 : 1;
        ctx.fillStyle = '#efe2c6';
        ctx.fillRect(cx - 3, cy + wing, 3, 2);
        ctx.fillRect(cx, cy, 3, 2);
        ctx.fillRect(cx + 3, cy + wing, 3, 2);
      } else {
        ctx.globalAlpha = 0.55 + Math.sin(c.phase * 3) * 0.3;
        ctx.fillStyle = '#f5dc96';
        ctx.fillRect(cx, cy, 2, 2);
      }
    }
    ctx.restore();

    // 4. Rótulo discreto de entrada a Refugio (espera a que termine el banner de región para no solaparse)
    const regionBannerBusy = (typeof CinematicDirector !== 'undefined' && !!CinematicDirector.regionBanner);
    if (this.bannerTimer > 0 && Game.state === 'playing' && !regionBannerBusy) {
      const a = Math.min(1, this.bannerTimer / 30, (170 - this.bannerTimer) / 20);
      if (a > 0.02) {
        ctx.save();
        ctx.globalAlpha = a * 0.92;
        ctx.font = 'bold 10px Silkscreen, monospace';
        const txt = this.activeZone.refugeName;
        const tw = ctx.measureText(txt).width;
        const bx = Math.round((CFG.VIEW_W - tw) / 2) - 14;
        ctx.fillStyle = '#111822';
        ctx.fillRect(bx, 56, tw + 28, 22);
        ctx.strokeStyle = '#c9a45c';
        ctx.strokeRect(bx, 56, tw + 28, 22);
        ctx.fillStyle = '#f0d79a';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(txt, CFG.VIEW_W / 2, 67);
        ctx.restore();
      }
    }
  },

  _drawPrompt(cx, cy, text, borderCol) {
    ctx.font = 'bold 9px Silkscreen, monospace';
    const tw = ctx.measureText(text).width;
    const bw = tw + 16, bh = 18;
    const y = Math.round(cy + Math.sin(Game.time * 0.1) * 2);
    ctx.fillStyle = '#111822';
    ctx.fillRect(cx - bw / 2, y - bh, bw, bh);
    ctx.strokeStyle = borderCol || '#dfbf7b';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - bw / 2, y - bh, bw, bh);
    ctx.fillStyle = '#efe2c6';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, y - bh / 2);
  },
};

window.SocialWorld = SocialWorld;
