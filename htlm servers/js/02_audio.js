/* ============================================================
   EMO-SHIFT TRAVEL v9.0 — MÓDULO 2: AUDIO
   ------------------------------------------------------------
   Dos capas de sonido:
   1) MÚSICA REAL — los 9 MP3 del autor (assets/musica/), gestionados
      por Music (ver más abajo) con crossfade y loop. Se usa
      HTMLAudioElement porque funciona con doble clic (file://),
      donde fetch/XHR de archivos locales está bloqueado por CORS.
   2) EFECTOS — sintetizados con Web Audio API (sin archivos): cada
      acción del juego tiene su blip/ruido característico.

   MAPA MUSICAL (assets/musica):
     menu       Maelstrom Pursuit (Menu Theme)   — menú y créditos
     ira        Maelstrom Pursuit                — niveles de IRA
     calma      farming clavel                   — niveles de CALMA
     miedo      Maelstrom Pursuit 2              — niveles de MIEDO
     alegria    The Challenge                    — niveles de ALEGRÍA
     secreto    farming clavel (1)               — niveles secretos
     boss       Crusider Fight (Heavier Rhythm)  — jefes 1-3
     finalboss  Belzebu Get DOWN!!               — jefe final
     ending     Revenge Song                     — cinemática final

   PARA CAMBIAR UN TEMA: reemplaza el MP3 en assets/musica/ manteniendo
   el nombre, o edita MUSIC_TRACKS (abajo).

   v13.23 — CAPA DE EMOCIÓN (Director de UX y Atmósfera):
   Sobre la música de lugar existente se añade una TERCERA capa
   sintetizada mineral (índigo/carbón, timbre oscuro) que reacciona
   al cambio de emoción de Nara. NO añade pistas musicales nuevas y
   NO toca ningún SFX existente (dash, jump, switch, …). Vive en su
   propio bus `emotionGain` para poder cortarla 60 ms sin afectar a
   la música de lugar ni al resto de efectos.
   ============================================================ */
"use strict";

// ------------------------------------------------------------
// MÚSICA REAL (HTMLAudio + crossfade)
// ------------------------------------------------------------
const MUSIC_TRACKS = {
  menu:      'assets/musica/menu.mp3',
  ira:       'assets/musica/ira.mp3',
  calma:     'assets/musica/calma.mp3',
  miedo:     'assets/musica/miedo.mp3',
  alegria:   'assets/musica/alegria.mp3',
  secreto:   'assets/musica/secreto.mp3',
  boss:      'assets/musica/boss.mp3',
  finalboss: 'assets/musica/finalboss.mp3',
  ending:    'assets/musica/ending.mp3',
};

const Music = {
  // dos reproductores alternos para hacer crossfade sin cortes secos
  a: null, b: null, currentKey: null, usingA: true,
  baseVol: 0.5, userVol: 0.5,          // userVol lo controla OPCIONES
  unlocked: false, pendingKey: null,   // pista a reproducir tras el 1er gesto

  // Crea los dos reproductores (lazy).
  // v9 NOTA: se usa document.createElement('audio') y NO new Audio(),
  // porque el objeto global Audio del juego PISA el constructor nativo.
  ensureElems(){
    if(this.a) return;
    this.a = document.createElement('audio'); this.a.loop = true; this.a.preload = 'auto';
    this.b = document.createElement('audio'); this.b.loop = true; this.b.preload = 'auto';
  },

  // Volumen efectivo actual (0..1)
  vol(){ return this.baseVol * this.userVol; },

  // Reproduce una pista con crossfade. Si el navegador aún no ha
  // tenido interacción del usuario, la guarda en pendingKey y la
  // lanza unlock() en el primer clic/tecla.
  // v9.2: si ya hay un crossfade en curso, lo cancela ANTES de
  // empezar el nuevo y pausa inmediatamente el "from" anterior
  // para que no queden dos pistas solapándose.
  play(key){
    if(!MUSIC_TRACKS[key]) key = 'ira';
    if(!this.unlocked){ this.pendingKey = key; return; }
    if(this.currentKey === key) return;          // ya suena
    this.ensureElems();
    // v9.2: cancelar crossfade previo y silenciar "from" de golpe
    // si todavía estaba fade-outándose.
    if(this.fadeInt){ clearInterval(this.fadeInt); this.fadeInt = null; }
    const from = this.usingA ? this.a : this.b;
    const to   = this.usingA ? this.b : this.a;
    this.usingA = !this.usingA;
    this.currentKey = key;
    // v9.2: silenciar y pausar el "from" anterior de inmediato para
    // que no suene encima de la nueva pista.
    try {
      if(from !== to && !from.paused){
        from.volume = 0;
        from.pause();
        from.currentTime = 0;
      }
    } catch(e){}
    try {
      to.src = MUSIC_TRACKS[key];
      to.volume = 0;
      to.currentTime = 0;
      const p = to.play();
      if(p && p.catch) p.catch(()=>{ /* autoplay bloqueado: lo reintentará unlock() */ });
    } catch(e){}
    // fundido cruzado en ~0.8 s (30 pasos de 26 ms) — solo sube el "to"
    // (el "from" ya está silenciado y pausado).
    const step = 1/30;
    let k = 0;
    this.fadeInt = setInterval(()=>{
      k++;
      try {
        to.volume = Math.min(1, k*step) * this.vol();
      } catch(e){}
      if(k >= 30){
        clearInterval(this.fadeInt); this.fadeInt = null;
      }
    }, 26);
  },

  // Detiene la música con fundido corto
  stop(){
    if(this.fadeInt) clearInterval(this.fadeInt);
    this.fadeInt = null;
    this.currentKey = null;
    for(const el of [this.a, this.b]){
      if(!el) continue;
      const target = el;
      const fade = setInterval(()=>{
        try {
          target.volume = Math.max(0, target.volume - 0.08);
          if(target.volume <= 0.02){ target.pause(); clearInterval(fade); }
        } catch(e){ clearInterval(fade); }
      }, 30);
    }
  },

  // Se llama en el primer gesto del usuario (clic o tecla)
  unlock(){
    if(this.unlocked) return;
    this.unlocked = true;
    if(this.pendingKey){
      const k = this.pendingKey; this.pendingKey = null;
      this.currentKey = null;      // fuerza el arranque real
      this.play(k);
    }
  },

  // Volumen de música desde OPCIONES (0..1)
  setVol(v){
    this.userVol = v;
    this.ensureElems();
    const cur = this.usingA ? this.a : this.b;
    try { if(cur) cur.volume = this.vol(); } catch(e){}
  },
};

// ------------------------------------------------------------
// EFECTOS SINTETIZADOS + fachada Audio (igual firma que v5-v7)
// ------------------------------------------------------------
const Audio = {
  ctx: null, masterGain: null, musicGain: null, sfxGain: null,
  settings: { musicVol:0.5, sfxVol:0.8 },
  // v13.23 — Capa de emoción: bus propio + memoria de estados.
  // _emotionLastEm sigue la última emoción sonada para detectar cambios;
  // _comboLast sigue el último comboState leído para detectar el pulso
  // de 1 frame de 'break'. _emotionLayerVol es el volumen de reposo del
  // bus (lo que se restaura tras un corte de 60 ms).
  emotionGain: null,
  _emotionLayerVol: 0.5,
  _emotionLastEm: 'ira',
  _comboLast: 'none',
  _comboWatchTimer: null,
  init(){
    if(this.ctx){ if(this.ctx.state==='suspended') this.ctx.resume(); return; }
    try {
      this.ctx = new (window.AudioContext||window.webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 1.0;
      // P12 — Limitador suave en master para evitar clipping al encadenar SFX rápidos
      if(typeof this.ctx.createDynamicsCompressor === 'function'){
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -10;
        this.compressor.knee.value = 12;
        this.compressor.ratio.value = 6;
        this.compressor.attack.value = 0.004;
        this.compressor.release.value = 0.12;
        this.masterGain.connect(this.compressor);
        this.compressor.connect(this.ctx.destination);
      } else {
        this.masterGain.connect(this.ctx.destination);
      }
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.settings.musicVol;
      this.musicGain.connect(this.masterGain);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.settings.sfxVol;
      this.sfxGain.connect(this.masterGain);
      // v13.23 — Bus de la capa de emoción. SALE del masterGain pero es
      // independiente de sfxGain y musicGain: un corte aquí NO silencia
      // ni los SFX existentes ni la música de lugar.
      this.emotionGain = this.ctx.createGain();
      this.emotionGain.gain.value = this._emotionLayerVol;
      this.emotionGain.connect(this.masterGain);
      // primer gesto del usuario -> arranca la música pendiente
      Music.unlock();
      // v13.23 — Vigilante de combo: pulso cada ~8 ms para no perderse
      // el frame de 1/60 s en el que p.comboState === 'break'. Se arranca
      // aquí porque el AudioContext ya está vivo; el tick se auto-vacía
      // (una lectura de campo) cuando no se está jugando.
      this._startComboWatch();
    } catch(e){}
  },
  resume(){ if(this.ctx && this.ctx.state==='suspended') this.ctx.resume().catch(()=>{}); },
  setMusicVol(v){
    this.settings.musicVol=v;
    if(this.musicGain) this.musicGain.gain.value=v;
    Music.setVol(v);   // la música real usa su propio control
  },
  setSfxVol(v){ this.settings.sfxVol=v; if(this.sfxGain) this.sfxGain.gain.value=v; },
  blip(freq,dur,type='square',vol=0.18,attack=0.005){
    if(!this.ctx||this.ctx.state!=='running') return;
    const o=this.ctx.createOscillator(), g=this.ctx.createGain();
    o.type=type; o.frequency.value=freq;
    const t=this.ctx.currentTime;
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+attack);
    g.gain.exponentialRampToValueAtTime(0.001,t+dur);
    o.connect(g); g.connect(this.sfxGain); o.start(); o.stop(t+dur);
  },
  slide(f1,f2,dur,type='square',vol=0.18){
    if(!this.ctx||this.ctx.state!=='running') return;
    const o=this.ctx.createOscillator(), g=this.ctx.createGain();
    o.type=type; const t=this.ctx.currentTime;
    o.frequency.setValueAtTime(f1,t);
    o.frequency.exponentialRampToValueAtTime(Math.max(1,f2),t+dur);
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+0.005);
    g.gain.exponentialRampToValueAtTime(0.001,t+dur);
    o.connect(g); g.connect(this.sfxGain); o.start(); o.stop(t+dur);
  },
  noise(dur,vol=0.15,filterFreq=800,filterType='lowpass'){
    if(!this.ctx||this.ctx.state!=='running') return;
    const bs=this.ctx.sampleRate*dur;
    const buf=this.ctx.createBuffer(1,bs,this.ctx.sampleRate);
    const d=buf.getChannelData(0);
    for(let i=0;i<bs;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/bs,2);
    const src=this.ctx.createBufferSource(); src.buffer=buf;
    const f=this.ctx.createBiquadFilter(); f.type=filterType; f.frequency.value=filterFreq;
    const g=this.ctx.createGain(); g.gain.value=vol;
    src.connect(f); f.connect(g); g.connect(this.sfxGain); src.start();
  },

  // ==========================================================
  // v13.23 — CAPA DE EMOCIÓN (sintetizada, mineral, oscura)
  // ==========================================================
  // Raíces graves por emoción. Todas ≤ 220 Hz y filtradas pasobajo
  // estricto: paleta índigo/carbón, SIN brillo ni neón. Cada emoción
  // tiene su color mineral propio para que el jugador lo reconozca
  // sin volver la capa chillona.
  _emotionRoot(em){
    switch(em){
      case 'ira':      return 98.0;     // G2 — denso, grave
      case 'calma':
      case 'tristeza': return 146.83;   // D3 — cálido medio
      case 'miedo':    return 130.81;   // C3 — menor, tenso
      case 'alegria':  return 196.0;    // G3 — medio APAGADO (no brillante)
      default:         return 130.81;
    }
  },
  // Tono base corto y oscuro que suena al cambiar de emoción.
  // Cuerpo mineral vía dos osciladores levemente desentonados
  // (triangle + sine) y pasobajo en 520 Hz que corta todo brillo.
  // Salen por `emotionGain`, no por sfxGain: capa distinta.
  _playEmotionBase(em){
    if(!this.ctx || this.ctx.state!=='running' || !this.emotionGain) return;
    const root = this._emotionRoot(em);
    const t = this.ctx.currentTime;
    const dur = 0.22;                 // corto
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    o1.type = 'triangle';
    o2.type = 'sine';
    o1.frequency.setValueAtTime(root, t);
    o2.frequency.setValueAtTime(root * 1.003, t);   // micro-detune → cuerpo, no coro
    // Miedo: micro-descenso para inestabilidad, sin subir el brillo.
    if(em === 'miedo'){
      o1.frequency.exponentialRampToValueAtTime(Math.max(1, root * 0.87), t + dur);
    }
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 520;          // índigo/carbón: corta agudos
    f.Q.value = 0.7;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.012);   // ataque suave
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o1.connect(f); o2.connect(f); f.connect(g); g.connect(this.emotionGain);
    o1.start(t); o2.start(t);
    o1.stop(t + dur + 0.02); o2.stop(t + dur + 0.02);
  },
  // Armónico suave (quinta justa por encima) que confirma el combo
  // Miedo→Alegría encadenado. Sine puro, pasobajo 700 Hz, volumen bajo
  // y entrada suave: NO es un brillo triunfal, es una confirmación mineral.
  _playComboHarmonic(em){
    if(!this.ctx || this.ctx.state!=='running' || !this.emotionGain) return;
    const root = this._emotionRoot(em);
    const fifth = root * 1.5;          // +7 semitonos (quinta justa)
    const t = this.ctx.currentTime;
    const dur = 0.34;
    const o = this.ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(fifth, t);
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 700; f.Q.value = 0.6;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.10, t + 0.020);   // entra suave
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(f); f.connect(g); g.connect(this.emotionGain);
    o.start(t); o.stop(t + dur + 0.02);
  },
  // 60 ms de silencio sobre la capa de emoción: señala el corte del
  // combo. Ramp bajada rápida (5 ms) → meseta de silencio (cut) →
  // subida suave de vuelta al volumen de reposo. NO toca musicGain
  // ni sfxGain: la música de lugar y los SFX siguen sonando.
  _cutEmotionLayer(ms){
    if(!this.ctx || !this.emotionGain) return;
    const t = this.ctx.currentTime;
    const cut = (ms || 60) / 1000;
    const restore = this._emotionLayerVol;
    try {
      const cur = this.emotionGain.gain.value;
      this.emotionGain.gain.cancelScheduledValues(t);
      this.emotionGain.gain.setValueAtTime(cur, t);
      this.emotionGain.gain.linearRampToValueAtTime(0, t + 0.005);        // corte rápido
      this.emotionGain.gain.setValueAtTime(0, t + cut);                   // meseta de silencio
      this.emotionGain.gain.linearRampToValueAtTime(restore, t + cut + 0.05);
    } catch(e){}
  },

  // Vigilante de combo: lee p.comboState a alta frecuencia para atrapar
  // el pulso de 1 frame de 'break', que NO va ligado a un switch de
  // emoción (la ventana de 8 frames expira sin conectar) y por tanto no
  // lo ve el hook sincrónico setActiveEmotion. Se arranca en init() y
  // se auto-vacía cuando no se está jugando. comboState lo define e
  // inicializa OTRO agente en 07_player.js; aquí SOLO se lee.
  _startComboWatch(){
    if(this._comboWatchTimer) return;
    // 8 ms ≈ 2× la cadencia de un frame de 1/60 s: minimiza perder el
    // pulso de 1 frame si el bucle fijo ejecuta varios pasos por rAF.
    this._comboWatchTimer = setInterval(()=>{ this._comboWatchTick(); }, 8);
  },
  _comboWatchTick(){
    // Fuera de juego: resetea la memoria de combo para no disparar un
    // 'break' fantasma al volver a jugar, y no hace nada más.
    if(typeof Game === 'undefined' || !Game || Game.state !== 'playing'){
      this._comboLast = 'none';
      return;
    }
    const p = (typeof Player !== 'undefined') ? Player : null;
    if(!p) return;
    const cs = p.comboState || 'none';
    // 'break' es un pulso de 1 frame: se detecta por TRANSICIÓN
    // (ningún otro estado → 'break') para reaccionar una sola vez.
    if(cs === 'break' && this._comboLast !== 'break'){
      this._cutEmotionLayer(60);
    }
    this._comboLast = cs;
  },

  // Tabla de efectos (idéntica a v7 — todos los módulos la llaman igual)
  _lastSfxAt: {},
  sfx(name, arg){
    if(!this.ctx) return; this.resume();
    // P12 — Anti-saturación: espaciado mínimo por efecto repetitivo
    const nowMs = performance.now();
    const minGap = (name === 'steam' || name === 'wind') ? 140 : (name === 'land' || name === 'menu' || name === 'crouch') ? 45 : 28;
    if(this._lastSfxAt[name] && (nowMs - this._lastSfxAt[name]) < minGap) return;
    this._lastSfxAt[name] = nowMs;
    switch(name){
      case 'jump': this.slide(330,540,0.13,'square',0.14); break;
      case 'djump': this.blip(523,0.08,'triangle',0.16); setTimeout(()=>this.blip(784,0.12,'triangle',0.12),50); break;
      case 'dash': this.noise(0.2,0.2,1400); this.blip(160,0.18,'sawtooth',0.1); break;
      case 'land': this.noise(0.08,0.12,280); break;
      case 'landHard': this.noise(0.14,0.2,220); this.blip(120,0.1,'sawtooth',0.07); break;
      case 'walljump': this.blip(280,0.1,'square',0.12); this.noise(0.06,0.1,500); break;
      case 'switch': this.blip(220,0.04,'sine',0.12); setTimeout(()=>this.blip(330,0.05,'sine',0.1),40); break;
      case 'fragment': this.blip(523,0.1,'sine',0.18); setTimeout(()=>this.blip(659,0.1,'sine',0.16),80); setTimeout(()=>this.blip(784,0.18,'sine',0.14),160); break;
      case 'death': this.noise(0.3,0.2,400); this.slide(220,80,0.4,'sawtooth',0.12); break;
      case 'resonance': this.blip(330,0.15,'sine',0.16); setTimeout(()=>this.blip(440,0.15,'sine',0.14),100); setTimeout(()=>this.blip(554,0.2,'sine',0.12),200); break;
      case 'echo': this.noise(0.15,0.15,800); this.blip(140,0.2,'sawtooth',0.07); break;
      case 'checkpoint': this.blip(440,0.08,'sine',0.14); setTimeout(()=>this.blip(587,0.12,'sine',0.12),60); break;
      case 'menu': this.blip(660,0.05,'square',0.1); break;
      case 'menuSelect': this.blip(440,0.05,'square',0.1); setTimeout(()=>this.blip(660,0.08,'square',0.08),40); break;
      case 'menuBack': this.blip(260,0.06,'triangle',0.09); setTimeout(()=>this.blip(196,0.08,'triangle',0.07),35); break;
      case 'bossHit': this.noise(0.2,0.28,600); this.slide(180,60,0.3,'sawtooth',0.14); break;
      case 'bossPhase': this.blip(80,0.4,'sawtooth',0.2); this.noise(0.4,0.18,400); break;
      case 'comboHit': {
        const mult = Math.max(1, Math.min(3, Number(arg) || 1));
        const base = 392 * (1 + (mult - 1) * 0.25);
        this.blip(base, 0.08, 'triangle', 0.11);
        setTimeout(() => this.blip(base * 1.25, 0.11, 'sine', 0.09), 42);
        break;
      }
      case 'comboFade':
        this.slide(330, 220, 0.14, 'sine', 0.05);
        break;
      // Motivos originales sintetizados para este proyecto (sin samples ni canciones):
      // “Puerta de andén” anuncia al jefe; “Hilo de cinta” acompaña recuerdos;
      // “Vapor ascendente” confirma que la columna elevó a Nara.
      case 'bossArrival':
        this.noise(0.42,0.08,260,'lowpass'); this.slide(104,62,0.72,'triangle',0.10);
        this.blip(196,0.28,'sine',0.08); setTimeout(()=>this.blip(146.8,0.42,'sine',0.07),150); break;
      case 'memoryThread':
        [392,440,523.25,440,349.23].forEach((n,i)=>setTimeout(()=>this.blip(n,0.3,'sine',0.065),i*145)); break;
      case 'steamLift':
        this.slide(196,392,0.38,'triangle',0.10); setTimeout(()=>this.blip(587.33,0.16,'sine',0.055),190); break;
      case 'signRead': this.blip(784,0.07,'sine',0.045); setTimeout(()=>this.blip(587,0.09,'sine',0.035),65); break;
      case 'doorOpen': this.blip(110,0.5,'triangle',0.12); setTimeout(()=>this.blip(165,0.5,'triangle',0.1),200); setTimeout(()=>this.blip(220,0.6,'triangle',0.08),400); break;
      case 'crouch': this.noise(0.05,0.06,600); break;
      case 'interact': this.blip(440,0.06,'sine',0.12); setTimeout(()=>this.blip(660,0.08,'sine',0.1),50); setTimeout(()=>this.blip(880,0.1,'sine',0.08),110); break;
      case 'wind': this.noise(0.5,0.08,1200,'bandpass'); break;
      case 'steam': this.noise(0.4,0.1,2000,'highpass'); break;
      case 'valve': this.blip(180,0.15,'sawtooth',0.12); this.noise(0.15,0.1,1000); break;
      case 'rebuild': this.blip(220,0.3,'sine',0.14); setTimeout(()=>this.blip(330,0.3,'sine',0.12),150); setTimeout(()=>this.blip(440,0.4,'sine',0.1),300); setTimeout(()=>this.blip(660,0.5,'sine',0.08),450); break;
      case 'achievement': this.blip(659,0.12,'sine',0.16); setTimeout(()=>this.blip(784,0.12,'sine',0.14),100); setTimeout(()=>this.blip(988,0.2,'sine',0.12),200); break;
      case 'upgrade': this.blip(440,0.15,'triangle',0.14); setTimeout(()=>this.blip(554,0.15,'triangle',0.12),100); setTimeout(()=>this.blip(659,0.2,'triangle',0.1),200); break;
      case 'hurt': this.noise(0.2,0.18,500); this.slide(440,110,0.25,'sawtooth',0.12); break;
      case 'enemyDeath': this.noise(0.25,0.2,600); this.slide(330,80,0.3,'sawtooth',0.1); break;
      case 'secret': this.blip(523,0.1,'sine',0.16); setTimeout(()=>this.blip(659,0.1,'sine',0.14),80); setTimeout(()=>this.blip(784,0.1,'sine',0.12),160); setTimeout(()=>this.blip(1047,0.25,'sine',0.14),240); break;
    }
  },
  // Arranca la música de una escena. En v9 la música real vive en Music;
  // el parámetro es una CLAVE de MUSIC_TRACKS (emoción, 'menu', 'boss'...).
  startMusic(trackKey){
    Music.play(trackKey || 'ira');
  },
  // v13.23 — Capa mineral de emoción. Se llama de forma SINCRÓNICA desde
  // switchEmotion(p, em) en 07_player.js en el MISMO paso de simulación
  // en el que p.emotion cambia (latencia < 16 ms, muy por debajo de 100).
  // Lee p.comboState (definido por otro agente) en ese mismo frame para
  // decidir si superpone el armónico de combo. Nara = P1 = objeto global
  // Player; en co-op P2 NO llama a este hook (la capa es del protagonista).
  setActiveEmotion(em){
    if(!this.ctx) return;
    this.resume();
    const prev = this._emotionLastEm;
    this._emotionLastEm = em;
    if(prev === em) return;            // sin cambio real: no re-sonar
    // Tono base mineral, oscuro, corto.
    this._playEmotionBase(em);
    // ¿Combo encadenado en el MISMO frame? Sólo lectura del campo.
    const p = (typeof Player !== 'undefined') ? Player : null;
    const cs = p ? p.comboState : undefined;
    if(cs === 'connect'){
      this._playComboHarmonic(em);     // quinta suave por encima
    }
    // Asegura que el vigilante de 'break' esté corriendo (arranca en
    // init(), pero por si el contexto se creó tarde).
    this._startComboWatch();
  },
  setBiome(levelKey){
    return this.contextManager ? this.contextManager.setBiome(levelKey) : 'station';
  },
  tickAmbient(gameState){
    if(this.contextManager) this.contextManager.tickAmbient(gameState);
  },
  playUi(kind, valueRatio){
    if(this.contextManager) this.contextManager.playUi(kind, valueRatio);
  },
  stopMusic(){
    if(this.contextManager) this.contextManager.clearBiome();
    Music.stop();
  }
};

// ============================================================
// GESTOR DE AUDIO CONTEXTUAL (Biomas del Andén Cero + UI)
// ============================================================
const BIOME_BY_LEVEL = {
  L1:'station', L2:'station', L3:'station', L24:'station', S1:'station', S3:'station',
  L4:'water', L5:'water', L6:'water', L15:'water', L20:'water',
  L7:'archive', L8:'archive', L9:'archive', L13:'archive', L17:'archive', L18:'archive', L21:'archive', L22:'archive', S4:'archive', S5:'archive',
  L10:'garden', L11:'garden', L12:'garden', L14:'garden', L16:'garden', L19:'garden', L23:'garden', S2:'garden',
  S6:'void'
};

class ContextualAudioManager {
  constructor(audioFacade){
    this.audio = audioFacade;
    this.currentBiome = 'station';
    this.currentLevelKey = '';
    this._tickCount = 0;
    this._lastHoverAt = 0;
    this._lastSliderAt = 0;
  }

  resolveBiome(levelKey){
    if(levelKey && BIOME_BY_LEVEL[levelKey]) return BIOME_BY_LEVEL[levelKey];
    const lvl = (typeof LEVELS !== 'undefined' && levelKey) ? LEVELS[levelKey] : (typeof Game !== 'undefined' ? Game.currentLevel : null);
    if(lvl){
      if(lvl.world === 2) return 'water';
      if(lvl.world === 3) return 'archive';
      if(lvl.world === 4) return 'garden';
      if(lvl.world === 5) return lvl.isSecret ? 'void' : 'station';
    }
    return 'station';
  }

  setBiome(levelKey){
    this.currentLevelKey = levelKey || '';
    this.currentBiome = this.resolveBiome(this.currentLevelKey);
    this._tickCount = 0;
    return this.currentBiome;
  }

  clearBiome(){
    this.currentLevelKey = '';
    this._tickCount = 0;
  }

  _safeNoise(dur, vol, filterFreq, filterType){
    try {
      if(!this.audio.ctx || this.audio.ctx.state !== 'running') return;
      if(typeof this.audio.ctx.createBuffer !== 'function' || typeof this.audio.ctx.createBufferSource !== 'function') return;
      this.audio.noise(dur, vol, filterFreq, filterType);
    } catch(e){}
  }

  _safeBlip(freq, dur, type, vol, attack){
    try {
      if(!this.audio.ctx || this.audio.ctx.state !== 'running') return;
      this.audio.blip(freq, dur, type, vol, attack);
    } catch(e){}
  }

  tickAmbient(gameState){
    const state = gameState || (typeof Game !== 'undefined' ? Game.state : 'menu');
    if(state !== 'playing') return;
    if(!this.audio.ctx || this.audio.ctx.state !== 'running') return;
    this._tickCount++;
    // Pulso ambiental discreto cada ~42 ticks (~0.7s) con densidad por bioma
    if(this._tickCount % 42 !== 0) return;
    const step = Math.floor(this._tickCount / 42);
    const biome = this.currentBiome || 'station';

    if(biome === 'station'){
      if(step % 3 === 0) this._safeNoise(0.28, 0.025, 420, 'bandpass');
      if(step % 6 === 2) this._safeBlip(196, 0.22, 'sine', 0.024, 0.03);
    } else if(biome === 'water'){
      if(step % 2 === 0) this._safeNoise(0.24, 0.03, 980, 'bandpass');
      if(step % 3 === 1) this._safeBlip(640 + (step % 4) * 75, 0.07, 'sine', 0.026, 0.008);
    } else if(biome === 'archive'){
      if(step % 4 === 0) this._safeBlip(130.8, 0.30, 'triangle', 0.022, 0.04);
      if(step % 5 === 1) this._safeBlip(1180, 0.025, 'square', 0.016, 0.004);
    } else if(biome === 'garden'){
      const breezy = this.currentLevelKey === 'L11' || this.currentLevelKey === 'L12';
      if(step % 2 === 0) this._safeNoise(0.36, breezy ? 0.042 : 0.026, breezy ? 1400 : 1050, 'bandpass');
      if(step % 5 === 3) this._safeBlip(523.25, 0.16, 'sine', 0.022, 0.02);
    } else if(biome === 'void'){
      if(step % 3 === 0) this._safeBlip(73.4, 0.38, 'sine', 0.03, 0.06);
      if(step % 7 === 4) this._safeBlip(880, 0.12, 'triangle', 0.018, 0.02);
    }
  }

  playUi(kind, valueRatio){
    if(!this.audio) return;
    if(kind !== 'hover' && kind !== 'slider'){
      this.audio.init();
      this.audio.resume();
    }
    if(!this.audio.ctx || this.audio.ctx.state !== 'running') return;
    const now = Date.now();
    switch(kind){
      case 'hover':
        if(now - this._lastHoverAt < 70) return;
        this._lastHoverAt = now;
        this._safeBlip(520, 0.03, 'triangle', 0.032, 0.004);
        break;
      case 'tab':
        this._safeBlip(440, 0.045, 'triangle', 0.06, 0.005);
        setTimeout(() => this._safeBlip(587.3, 0.055, 'sine', 0.05, 0.005), 32);
        break;
      case 'slider': {
        if(now - this._lastSliderAt < 45) return;
        this._lastSliderAt = now;
        const r = Math.max(0, Math.min(1, Number(valueRatio) || 0));
        this._safeBlip(280 + r * 360, 0.035, 'sine', 0.048, 0.004);
        break;
      }
      case 'buy':
        this._safeBlip(523.25, 0.07, 'triangle', 0.10, 0.005);
        setTimeout(() => this._safeBlip(659.25, 0.09, 'sine', 0.09, 0.005), 55);
        setTimeout(() => this._safeBlip(783.99, 0.12, 'sine', 0.08, 0.005), 115);
        break;
      case 'error':
        this._safeBlip(170, 0.09, 'sawtooth', 0.07, 0.005);
        setTimeout(() => this._safeBlip(135, 0.11, 'triangle', 0.06, 0.005), 55);
        break;
      case 'back':
        this.audio.sfx('menuBack');
        break;
      case 'confirm':
        this.audio.sfx('menuSelect');
        break;
      case 'click':
      default:
        this.audio.sfx('menu');
        break;
    }
  }
}

Audio.contextManager = new ContextualAudioManager(Audio);

