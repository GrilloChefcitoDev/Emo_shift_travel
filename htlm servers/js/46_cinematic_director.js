/* ============================================================
   EMO-SHIFT TRAVEL — MÓDULO 46: DIRECTOR CINEMATOGRÁFICO
   ------------------------------------------------------------
   Controlador unificado determinista a 60 Hz para:
     • Protección ante pérdida de foco/pestaña (visibilitychange/blur)
       para no consumir QTE ni saltar escenas ni duplicar audio.
     • Detección dinámica de tecla reasignada / mando (Controls + Gamepad).
     • Microescena no intrusiva de recogida de fragmentos ('F').
     • Banner atmosférico de llegada a región/estación.
     • Outros cinematográficos diferenciados de los 4 jefes (L3, L6, L9, L12).
   ============================================================ */
"use strict";

const BOSS_OUTRO_DATA = {
  menor: {
    title: 'ECO MENOR DISUELTO',
    line: 'El silencio que aprendiste a guardar cede por primera vez.',
    unlock: 'CAMINO ABIERTO HACIA LA ESTACIÓN MAREA',
    accent: '#c9a45c',
    particleCols: ['#e5c16c', '#9a84c8', '#f5e8c8'],
    duration: 270,
  },
  guardian: {
    title: 'GUARDIÁN EN REPOSO',
    line: 'El peso que nunca debiste cargar sola descansa al fin.',
    unlock: 'NUEVOS ANDENES ABIERTOS · AVANZA HACIA LA PUERTA',
    accent: '#7ec4cf',
    particleCols: ['#7ec4cf', '#d29e5a', '#e8ddc4'],
    duration: 280,
  },
  espejo: {
    title: 'ESPEJO DESPEJADO',
    line: 'Las culpas que inventó el miedo se quiebran en el aire.',
    unlock: 'RUTA LIBRE HACIA LA CUMBRE Y LOS SECRETOS',
    accent: '#b798e6',
    particleCols: ['#c5a8f0', '#f2e8c9', '#8cd4dc'],
    duration: 280,
  },
  final: {
    title: 'LA VOZ ORIGINAL SILENCIADA',
    line: 'Las cuatro emociones laten juntas. El umbral final te espera.',
    unlock: 'CRUZA LA PUERTA PARA TOMAR TU DECISIÓN',
    accent: '#e0b868',
    particleCols: ['#d96b52', '#70b8c4', '#9e84d6', '#e6c268'],
    duration: 330,
  },
};

const CinematicDirector = {
  tabPaused: false,
  lastInputDevice: 'keyboard', // 'keyboard' | 'gamepad'
  fragmentMicros: [],
  regionBanner: null,
  bossOutro: null,
  _gamepadPrevBtn: false,

  init() {
    if (this._bound) return;
    this._bound = true;
    document.addEventListener('visibilitychange', () => {
      this.tabPaused = !!document.hidden;
    });
    window.addEventListener('blur', () => {
      this.tabPaused = true;
    });
    window.addEventListener('focus', () => {
      this.tabPaused = false;
      if (typeof Audio !== 'undefined') {
        Audio.init();
        Audio.resume();
      }
    });
    window.addEventListener('keydown', () => { this.lastInputDevice = 'keyboard'; }, { passive: true });
    window.addEventListener('pointerdown', () => { this.lastInputDevice = 'keyboard'; }, { passive: true });
  },

  isPausedByFocus() {
    return !!(this.tabPaused || document.hidden);
  },

  // Sondeo ligero de mando (Gamepad API estándar) para QTE y avance de cinemáticas
  pollGamepad() {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return { confirm: false, interactHeld: false, skip: false };
    const pads = navigator.getGamepads();
    let confirmNow = false, interactHeld = false, skipNow = false;
    for (let i = 0; i < pads.length; i++) {
      const gp = pads[i];
      if (!gp || !gp.connected) continue;
      // Botón 0 = A/Cruz, Botón 2 = X/Cuadrado, Botón 9 = Start/Options
      const bA = !!(gp.buttons[0] && gp.buttons[0].pressed);
      const bX = !!(gp.buttons[2] && gp.buttons[2].pressed);
      const bStart = !!(gp.buttons[9] && gp.buttons[9].pressed);
      if (bA || bX || bStart) this.lastInputDevice = 'gamepad';
      if (bA || bX) interactHeld = true;
      if ((bA || bX) && !this._gamepadPrevBtn) confirmNow = true;
      if (bStart && !this._gamepadPrevBtn) skipNow = true;
    }
    this._gamepadPrevBtn = interactHeld || skipNow;
    return { confirm: confirmNow, interactHeld, skip: skipNow };
  },

  getInteractPrompt() {
    if (this.lastInputDevice === 'gamepad') return 'A / ✕';
    if (typeof Controls !== 'undefined' && typeof Controls.primaryLabel === 'function') {
      const lbl = Controls.primaryLabel('p1', 'interact');
      if (lbl && lbl !== '—') return lbl;
    }
    return 'E';
  },

  getAdvancePrompt() {
    if (this.lastInputDevice === 'gamepad') return 'A / ✕';
    return 'ESPACIO';
  },

  // ---------------- MICROESCENA DE RECOGIDA DE FRAGMENTO ----------------
  triggerFragmentMicro(worldX, worldY, collected, total, levelKey) {
    const isLast = total > 0 && collected >= total;
    const lvl = (typeof LEVELS !== 'undefined' && LEVELS[levelKey]) || null;
    const em = (lvl && lvl.emotion) || (typeof Player !== 'undefined' && Player.emotion) || 'ira';
    const motifMap = {
      ira:     { col: '#e69464', alt: '#f5d98a', style: 'ember' },
      calma:   { col: '#8ed6dc', alt: '#d8f2f5', style: 'ripple' },
      miedo:   { col: '#b89ee6', alt: '#ece2ff', style: 'shard' },
      alegria: { col: '#e6c86e', alt: '#fff5cc', style: 'breeze' },
    };
    const mSpec = motifMap[em] || motifMap.calma;
    const col = isLast ? '#f5d98a' : mSpec.col;
    const ribbons = [];
    const n = (typeof Game !== 'undefined' && Game.settings && Game.settings.reduceFx) ? 3 : 6;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      ribbons.push({
        ox: Math.cos(a) * 14,
        oy: Math.sin(a) * 10 - 10,
        phase: i * 0.9,
        col: i % 2 === 0 ? col : mSpec.alt,
      });
    }
    this.fragmentMicros.push({
      wx: worldX,
      wy: worldY,
      t: 0,
      maxT: isLast ? 126 : 96,
      collected,
      total,
      isLast,
      levelKey,
      motif: mSpec.style,
      accent: col,
      ribbons,
      label: isLast
        ? 'ÚLTIMO FRAGMENTO · LA PUERTA RESUENA'
        : `FRAGMENTO ${collected}/${total} · MEMORIA ENLAZADA`,
    });
    if (this.fragmentMicros.length > 3) this.fragmentMicros.shift();
  },

  // ---------------- BANNER AMBIENTAL DE LLEGADA A REGIÓN ----------------
  triggerRegionBanner(levelKey) {
    if (typeof LEVELS === 'undefined' || !LEVELS[levelKey]) return;
    const lvl = LEVELS[levelKey];
    const emInfo = (typeof EMOTION_INFO !== 'undefined' && EMOTION_INFO[lvl.emotion]) || { glow: '#d2bd84' };
    const isPrism = lvl.isSecret || lvl.isFinal || /^L(12|2[1-4])$/.test(levelKey);
    const motif = isPrism ? 'prism' : (lvl.emotion || 'ira');
    const chapterTag = lvl.isSecret
      ? 'RECUERDO OCULTO · ' + levelKey
      : (lvl.isBoss ? 'UMBRAL DE GUARDIÁN · ' + levelKey : 'ESTACIÓN · ' + levelKey);
    this.regionBanner = {
      t: 0,
      maxT: 150,
      chapter: chapterTag,
      title: String(lvl.name || levelKey).toUpperCase(),
      subtitle: lvl.subtitle || '',
      accent: emInfo.glow || '#d2bd84',
      motif,
    };
  },

  // ---------------- OUTRO CINEMATOGRÁFICO DE JEFE ----------------
  startBossOutro(bossType, levelKey, bossX, bossY, bossW, bossH, onDone) {
    const spec = BOSS_OUTRO_DATA[bossType] || BOSS_OUTRO_DATA.menor;
    const savedCamX = (typeof Game !== 'undefined' && Game.camera) ? Game.camera.x : 0;
    const savedCamY = (typeof Game !== 'undefined' && Game.camera) ? Game.camera.y : 0;
    const targetCamX = Math.max(0, Math.min(
      (typeof worldW === 'function' ? worldW() : 960) - CFG.VIEW_W,
      (bossX + bossW / 2) - CFG.VIEW_W * 0.56
    ));
    const particles = [];
    const pCount = (Game.settings && Game.settings.reduceFx) ? 14 : 32;
    for (let i = 0; i < pCount; i++) {
      particles.push({
        x: bossX + bossW * (0.15 + ((i * 37) % 70) / 100),
        y: bossY + bossH * (0.2 + ((i * 53) % 70) / 100),
        vx: Math.sin(i * 1.9) * 0.45,
        vy: -0.35 - ((i * 17) % 10) * 0.08,
        col: spec.particleCols[i % spec.particleCols.length],
        size: (i % 3 === 0) ? 3 : 2,
        delay: (i * 4) % 90,
      });
    }
    this.bossOutro = {
      type: bossType,
      levelKey,
      spec,
      t: 0,
      dur: spec.duration,
      bx: bossX,
      by: bossY,
      bw: bossW,
      bh: bossH,
      savedCamX,
      savedCamY,
      targetCamX,
      particles,
      onDone: onDone || null,
      prevMusicVol: (Game.settings && Game.settings.musicVol != null) ? Game.settings.musicVol : 0.5,
    };
    Game.state = 'bossOutro';
    this.regionBanner = null;
    if (typeof clearToasts === 'function') clearToasts();
    // Hacer que la música respire durante el outro
    if (typeof Audio !== 'undefined' && typeof Audio.setMusicVol === 'function') {
      Audio.setMusicVol(Math.max(0.08, this.bossOutro.prevMusicVol * 0.35));
      Audio.sfx('memoryThread');
    }
    if (typeof Player !== 'undefined') {
      Player.vx = 0;
      Player.dashTimer = 0;
      Player.facing = (bossX + bossW / 2 >= Player.x + Player.w / 2) ? 1 : -1;
      Player.state = 'lookup';
    }
  },

  isBossOutroActive() {
    return !!this.bossOutro;
  },

  updateBossOutro() {
    const o = this.bossOutro;
    if (!o || this.isPausedByFocus()) return;
    o.t++;
    // Paneo suave hacia el jefe y regreso al jugador al final
    if (typeof Game !== 'undefined' && Game.camera) {
      const k = o.t / o.dur;
      if (k < 0.72) {
        Game.camera.x += (o.targetCamX - Game.camera.x) * 0.06;
      } else {
        Game.camera.x += (o.savedCamX - Game.camera.x) * 0.12;
      }
      Game.camera.shake = Math.max(0, (Game.camera.shake || 0) * 0.86);
    }
    for (const p of o.particles) {
      if (o.t >= p.delay) {
        p.x += p.vx + Math.sin(o.t * 0.04 + p.delay) * 0.18;
        p.y += p.vy;
      }
    }
    if (o.t === 95 && typeof Audio !== 'undefined') Audio.sfx('rebuild');
    if (o.t >= o.dur) {
      this.finishBossOutro();
    }
  },

  advanceBossOutro() {
    const o = this.bossOutro;
    if (!o) return;
    if (o.t < Math.floor(o.dur * 0.65)) {
      o.t = Math.floor(o.dur * 0.68);
      if (typeof Audio !== 'undefined') Audio.sfx('menu');
    } else {
      this.finishBossOutro();
    }
  },

  finishBossOutro() {
    const o = this.bossOutro;
    if (!o) return;
    this.bossOutro = null;
    if (typeof Game !== 'undefined' && Game.camera) {
      Game.camera.x = o.savedCamX;
      Game.camera.y = o.savedCamY;
      Game.camera.shake = 0;
    }
    if (typeof Audio !== 'undefined' && typeof Audio.setMusicVol === 'function') {
      Audio.setMusicVol(o.prevMusicVol);
    }
    if (typeof Game !== 'undefined') Game.state = 'playing';
    if (typeof Player !== 'undefined') Player.state = 'idle';
    if (typeof showToast === 'function') {
      showToast(o.spec.title, o.spec.unlock);
    }
    if (o.onDone) o.onDone();
  },

  updateMicros() {
    if (this.isPausedByFocus()) return;
    for (let i = this.fragmentMicros.length - 1; i >= 0; i--) {
      this.fragmentMicros[i].t++;
      if (this.fragmentMicros[i].t >= this.fragmentMicros[i].maxT) {
        this.fragmentMicros.splice(i, 1);
      }
    }
    if (this.regionBanner) {
      this.regionBanner.t++;
      if (this.regionBanner.t >= this.regionBanner.maxT) {
        this.regionBanner = null;
      }
    }
  },

  // Dibuja microescenas no bloqueantes sobre el mundo durante playing
  drawMicroOverlays(c2, W, H) {
    // 1. Microescenas de recogida de fragmentos
    for (const m of this.fragmentMicros) {
      const k = m.t / m.maxT;
      const sx = m.wx - (Game.camera ? Game.camera.x : 0);
      const sy = m.wy - (Game.camera ? Game.camera.y : 0);
      c2.save();
      c2.imageSmoothingEnabled = false;

      // Atenuación breve del entorno en los primeros 32 ticks
      if (m.t < 32 && !(Game.settings && Game.settings.reduceFx)) {
        const dim = Math.sin((m.t / 32) * Math.PI) * 0.13;
        c2.fillStyle = `rgba(8, 12, 20, ${dim.toFixed(3)})`;
        c2.fillRect(0, 0, W, H);
      }

      // Anillo pixel-art de liberación de memoria en el punto del fragmento
      if (k < 0.45) {
        const rk = k / 0.45;
        const r = Math.round(6 + rk * 32);
        c2.globalAlpha = (1 - rk) * 0.85;
        c2.strokeStyle = m.isLast ? '#f5d98a' : '#8ed6dc';
        c2.lineWidth = 2;
        c2.strokeRect(Math.round(sx - r), Math.round(sy - r), r * 2, r * 2);
      }

      // Cintas de memoria viajando hacia Nara o el contador HUD superior-derecho
      const targetX = m.isLast ? (W - 110) : ((typeof Player !== 'undefined') ? (Player.x + Player.w / 2 - Game.camera.x) : W / 2);
      const targetY = m.isLast ? 54 : ((typeof Player !== 'undefined') ? (Player.y + 8 - Game.camera.y) : H / 2);
      const travelK = Math.min(1, Math.max(0, (k - 0.08) / 0.52));
      const ease = travelK * travelK * (3 - 2 * travelK);
      if (k < 0.65) {
        for (const rb of m.ribbons) {
          const px = (sx + rb.ox * (1 - ease)) + (targetX - sx) * ease + Math.sin(m.t * 0.22 + rb.phase) * (1 - ease) * 10;
          const py = (sy + rb.oy * (1 - ease)) + (targetY - sy) * ease - Math.sin(ease * Math.PI) * 24;
          c2.globalAlpha = (1 - travelK * 0.55) * 0.92;
          c2.fillStyle = rb.col;
          c2.fillRect(Math.round(px - 1), Math.round(py - 1), 3, 3);
        }
      }

      // Cinta discreta superior-centro con nombre del logro sin tapar la acción
      const bannerA = Math.min(1, m.t / 12) * Math.min(1, (m.maxT - m.t) / 22);
      if (bannerA > 0.02) {
        c2.globalAlpha = bannerA;
        const bw = Math.min(W - 40, Math.max(250, m.label.length * 7.6 + 38));
        const bh = 24;
        const bx = Math.round((W - bw) / 2);
        const by = 14 + Math.round((1 - Math.min(1, m.t / 12)) * -8);
        c2.fillStyle = 'rgba(12, 17, 25, 0.90)';
        c2.fillRect(bx, by, bw, bh);
        c2.strokeStyle = m.isLast ? '#e6c268' : '#7ec4cf';
        c2.lineWidth = 1;
        c2.strokeRect(bx, by, bw, bh);
        // Mini-casete pixel a la izquierda
        c2.fillStyle = m.isLast ? '#e6c268' : '#7ec4cf';
        c2.fillRect(bx + 8, by + 7, 12, 9);
        c2.fillStyle = '#141824';
        c2.fillRect(bx + 10, by + 9, 3, 3);
        c2.fillRect(bx + 15, by + 9, 3, 3);
        c2.fillStyle = '#f2ece1';
        c2.font = 'bold 10px Silkscreen, monospace';
        c2.textAlign = 'center';
        c2.textBaseline = 'middle';
        c2.fillText(m.label, bx + bw / 2 + 8, by + bh / 2 + 1);
      }
      c2.restore();
    }

    // 2. Banner de llegada a estación / región con motivo visual propio de cada una de las 5 regiones
    if (this.regionBanner && this.fragmentMicros.length === 0) {
      const b = this.regionBanner;
      const a = Math.min(1, b.t / 22) * Math.min(1, (b.maxT - b.t) / 28);
      if (a > 0.02) {
        c2.save();
        c2.globalAlpha = a;
        const cx = W / 2, topY = 76;
        const lineW = Math.round(210 * Math.min(1, b.t / 28));
        c2.fillStyle = 'rgba(10, 14, 22, 0.78)';
        c2.fillRect(cx - 196, topY - 24, 392, 66);
        if (b.motif === 'prism') {
          const cols = ['#d96b52', '#70b8c4', '#9e84d6', '#e6c268'];
          const seg = Math.max(8, Math.floor(lineW / 4));
          for (let i = 0; i < 4; i++) {
            c2.fillStyle = cols[i];
            c2.fillRect(cx - seg * 2 + i * seg, topY - 24, seg, 2);
            c2.fillRect(cx - seg * 2 + i * seg, topY + 40, seg, 2);
          }
        } else {
          c2.fillStyle = b.accent;
          c2.fillRect(cx - lineW / 2, topY - 24, lineW, 2);
          c2.fillRect(cx - lineW / 2, topY + 40, lineW, 2);
        }
        // Detalle ambiental sutil específico de la región (sin ruido excesivo)
        if (!(Game.settings && Game.settings.reduceFx)) {
          if (b.motif === 'calma') {
            c2.fillStyle = '#8ed6dc';
            for (let i = 0; i < 5; i++) {
              const rx = cx - 160 + ((i * 78 + b.t * 1.1) % 320);
              c2.fillRect(Math.round(rx), topY + 35, 16, 1);
            }
          } else if (b.motif === 'miedo') {
            c2.fillStyle = '#b89ee6';
            const glintX = cx - 170 + ((b.t * 4) % 340);
            c2.fillRect(Math.round(glintX), topY - 20, 2, 56);
          } else if (b.motif === 'alegria') {
            c2.fillStyle = '#f2d984';
            for (let i = 0; i < 4; i++) {
              const px = cx - 150 + ((i * 90 + b.t * 1.4) % 300);
              const py = topY - 12 + Math.round(Math.sin(b.t * 0.09 + i) * 14);
              c2.fillRect(Math.round(px), py, 3, 2);
            }
          } else if (b.motif === 'ira') {
            c2.fillStyle = '#e5a468';
            c2.fillRect(cx - 178, topY + 8, 12, 2);
            c2.fillRect(cx + 166, topY + 8, 12, 2);
          }
        }
        c2.textAlign = 'center';
        c2.textBaseline = 'middle';
        c2.font = '9px Silkscreen, monospace';
        c2.fillStyle = b.accent;
        c2.fillText(b.chapter, cx, topY - 10);
        c2.font = 'bold 17px Silkscreen, monospace';
        c2.fillStyle = '#f4ecd8';
        c2.fillText(b.title, cx, topY + 10);
        if (b.subtitle) {
          c2.font = '10px Silkscreen, monospace';
          c2.fillStyle = '#c4baa6';
          c2.fillText(b.subtitle, cx, topY + 28);
        }
        c2.restore();
      }
    }
  },

  // Dibuja el Outro Cinematográfico del Jefe sobre el escenario real
  drawBossOutro(c2, W, H) {
    const o = this.bossOutro;
    if (!o) return;
    const k = o.t / o.dur;
    const barH = Math.round(44 * Math.min(1, o.t / 24) * Math.min(1, (o.dur - o.t) / 22));
    const sx = o.bx - (Game.camera ? Game.camera.x : 0);
    const sy = o.by - (Game.camera ? Game.camera.y : 0);
    const cx = sx + o.bw / 2;

    c2.save();
    c2.imageSmoothingEnabled = false;

    // Viñeta atmosférica que enfoca el desenlace
    const vigA = Math.min(0.45, k * 0.9) * Math.min(1, (1 - k) * 5);
    c2.fillStyle = `rgba(9, 13, 20, ${vigA.toFixed(3)})`;
    c2.fillRect(0, 0, W, H);

    // Frame de derrota (Frame 5) del jefe v2 disolviéndose con calma
    if (k < 0.78 && typeof BOSS_PX_SPRITES !== 'undefined') {
      const spr = BOSS_PX_SPRITES.get(o.type, 'west', 0, 'calma', 'defeat');
      if (spr) {
        const fade = Math.max(0, 1 - Math.max(0, k - 0.25) / 0.53);
        const dh = Math.round(o.bh * 1.18);
        const dw = Math.round(dh * (spr.width / Math.max(1, spr.height)));
        c2.globalAlpha = fade;
        c2.drawImage(spr, Math.round(cx - dw / 2), Math.round(sy + (o.bh - dh) / 2 - k * 10), dw, dh);
      }
    }

    // Partículas ascendentes características del jefe
    for (const p of o.particles) {
      if (o.t < p.delay) continue;
      const age = (o.t - p.delay) / 140;
      if (age >= 1) continue;
      c2.globalAlpha = (1 - age) * 0.85;
      c2.fillStyle = p.col;
      c2.fillRect(Math.round(p.x - Game.camera.x), Math.round(p.y - Game.camera.y), p.size, p.size);
    }
    c2.globalAlpha = 1;

    // Barras letterbox cinematográficas con filete de latón
    c2.fillStyle = '#090c12';
    c2.fillRect(0, 0, W, barH);
    c2.fillRect(0, H - barH, W, barH);
    c2.fillStyle = o.spec.accent;
    c2.fillRect(0, barH, W, 2);
    c2.fillRect(0, H - barH - 2, W, 2);

    // Tarjeta de título + consecuencia narrativa
    const textA = Math.min(1, Math.max(0, (o.t - 26) / 24)) * Math.min(1, (o.dur - o.t) / 24);
    if (textA > 0.02) {
      c2.globalAlpha = textA;
      c2.textAlign = 'center';
      c2.textBaseline = 'middle';
      c2.font = 'bold 20px Silkscreen, monospace';
      c2.fillStyle = '#090d10';
      c2.fillText(o.spec.title, W / 2 + 2, 92);
      c2.fillStyle = o.spec.accent;
      c2.fillText(o.spec.title, W / 2, 90);
      c2.fillStyle = '#c9a45c';
      c2.fillRect(W / 2 - 96, 106, 192, 2);
      c2.font = '12px Silkscreen, monospace';
      c2.fillStyle = '#f2ece1';
      c2.fillText(o.spec.line, W / 2, 126);

      // Consecuencia en el mundo dentro de la banda inferior
      if (o.t > 90) {
        const subA = Math.min(1, (o.t - 90) / 22) * textA;
        c2.globalAlpha = subA;
        c2.font = '10px Silkscreen, monospace';
        c2.fillStyle = '#d8c89e';
        c2.fillText(o.spec.unlock, W / 2, H - Math.max(22, barH / 2));
      }
    }

    // Aviso discreto de salto
    c2.globalAlpha = 0.65;
    c2.textAlign = 'right';
    c2.font = '9px Silkscreen, monospace';
    c2.fillStyle = '#c8bca6';
    c2.fillText(`[${this.getAdvancePrompt()}] CONTINUAR · [ESC] SALTAR`, W - 16, H - 10);
    c2.restore();
  },
};

CinematicDirector.init();
window.CinematicDirector = CinematicDirector;
window.BOSS_OUTRO_DATA = BOSS_OUTRO_DATA;
