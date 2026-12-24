/* ============================================================
   EMO-SHIFT TRAVEL v9.2 — MÓDULO 3: CONTROLES
   ------------------------------------------------------------
   v9.2 — Mejoras:
   • Identidad física: cada asignación guarda (code, label). El
     "code" es event.code (físico, no depende del teclado ni del
     layout). El "label" es legible (ej: "←", "ESPACIO").
   • Detección de conflictos: si reasignas una tecla que ya está
     usada por otra acción, el sistema avisa y desasigna la
     acción previa (con cancelación por Escape).
   • Etiquetas claras para todas las teclas especiales.
   • Carga/guardado sigue en localStorage (clave emoShift_controls_v3
     por compatibilidad con guardados anteriores, pero el esquema
     interno ahora es { code, label } por acción).
   ============================================================ */
"use strict";

// Tabla de códigos físicos -> etiqueta legible.
// Se usa para mostrar las teclas asignadas en la UI de remapeo.
const KEY_LABELS = {
  // Letras y dígitos: se muestran en mayúsculas automáticamente
  // Flechas
  'ArrowLeft':'←', 'ArrowRight':'→', 'ArrowUp':'↑', 'ArrowDown':'↓',
  // Modificadores
  'ShiftLeft':'SHIFT', 'ShiftRight':'SHIFT-D',
  'ControlLeft':'CTRL', 'ControlRight':'CTRL-D',
  'AltLeft':'ALT', 'AltRight':'ALT-D',
  'Space':'ESPACIO',
  'Enter':'ENTER', 'NumpadEnter':'ENTER-N',
  'Escape':'ESC', 'Tab':'TAB', 'Backspace':'⌫',
  // Numpad
  'Numpad0':'NUM0','Numpad1':'NUM1','Numpad2':'NUM2','Numpad3':'NUM3',
  'Numpad4':'NUM4','Numpad5':'NUM5','Numpad6':'NUM6','Numpad7':'NUM7',
  'Numpad8':'NUM8','Numpad9':'NUM9',
  'NumpadAdd':'+','NumpadSubtract':'-','NumpadMultiply':'*','NumpadDivide':'/',
  'NumpadDecimal':'.',
};

// Etiqueta legible para un código físico. Letras/dígitos se devuelven
// en mayúsculas (p. ej. "KeyA" -> "A", "Digit1" -> "1").
function codeToLabel(code){
  if(!code) return '—';
  if(KEY_LABELS[code]) return KEY_LABELS[code];
  if(code.startsWith('Key') && code.length === 4) return code.slice(3);
  if(code.startsWith('Digit') && code.length === 7) return code.slice(5);
  if(code.startsWith('Numpad')) return 'NUM' + code.slice(6);
  if(code.startsWith('Arrow')) return code.slice(5);
  return code.toUpperCase();
}

// v9.2 — Esquema por defecto. Cada acción = [{code, label}, ...]
// El código se compara con event.code; el label solo se muestra en UI.
// Para acciones con varias teclas (por compatibilidad), se usa un array.
const Controls = {
  // Mapa legacy de nombre interno -> códigos físicos. La lógica del
  // juego sigue usando isPressed/wasJustPressed con estos arrays.
  // v9.2: las teclas se guardan como (code, label). El motor 18_input
  // ahora compara contra e.code en vez de e.key.toLowerCase().
  p1: {
    left:   [{code:'KeyA', label:'A'}],
    right:  [{code:'KeyD', label:'D'}],
    up:     [{code:'KeyW', label:'W'}],
    down:   [{code:'KeyS', label:'S'}],
    jump:   [{code:'Space', label:'ESPACIO'}],
    dash:   [{code:'ShiftLeft', label:'SHIFT'}],
    crouch: [{code:'ControlLeft', label:'CTRL'}],
    interact:[{code:'KeyE', label:'E'}],
    emotion1:[{code:'Digit1', label:'1'}],
    emotion2:[{code:'Digit2', label:'2'}],
    emotion3:[{code:'Digit3', label:'3'}],
    emotion4:[{code:'Digit4', label:'4'}],
    pause:  [{code:'Escape', label:'ESC'}],
    respawn:[{code:'KeyR', label:'R'}],
    inventory:[{code:'Tab', label:'TAB'}, {code:'KeyI', label:'I'}],
    potion: [{code:'KeyP', label:'P'}],
  },
  p2: {
    left:   [{code:'ArrowLeft', label:'←'}],
    right:  [{code:'ArrowRight', label:'→'}],
    up:     [{code:'ArrowUp', label:'↑'}],
    down:   [{code:'ArrowDown', label:'↓'}],
    jump:   [{code:'Enter', label:'ENTER'}],
    dash:   [{code:'NumpadDivide', label:'/'}],
    crouch: [{code:'NumpadDecimal', label:'.'}],
    interact:[{code:'Comma', label:','}],
    emotion1:[{code:'Numpad1', label:'NUM1'}],
    emotion2:[{code:'Numpad2', label:'NUM2'}],
    emotion3:[{code:'Numpad3', label:'NUM3'}],
    emotion4:[{code:'Numpad4', label:'NUM4'}],
    pause:  [],
    respawn:[{code:'Numpad0', label:'NUM0'}],
    inventory:[],
    potion: [],
  },
  labels: {
    left:'Mover izq.', right:'Mover der.', up:'Mirar arriba', down:'Agacharse',
    jump:'Saltar', dash:'Dash', crouch:'Agacharse (alt.)', interact:'Interactuar',
    emotion1:'Ira', emotion2:'Calma', emotion3:'Miedo', emotion4:'Alegría',
    pause:'Pausa', respawn:'Reaparecer', inventory:'Inventario', potion:'Poción'
  },
  // Devuelve el primer par {code, label} de una acción (el "primario").
  primary(player, action){ return this[player][action][0] && this[player][action][0].code; },
  primaryLabel(player, action){
    const arr = this[player][action];
    return arr && arr[0] ? arr[0].label : '—';
  },
  // ¿Algún code de (action) está pulsado en keys?
  // v9.2: keys ahora se indexa por e.code. La compatibilidad con
  // claves viejas (e.key.toLowerCase()) se mantiene a través de un
  // índice secundario en 18_input.
  isPressed(player, action, keys){
    const arr = this[player][action];
    if(!arr) return false;
    for(const k of arr){ if(keys[k.code]) return true; }
    return false;
  },
  wasJustPressed(player, action, justPressed){
    const arr = this[player][action];
    if(!arr) return false;
    for(const k of arr){ if(justPressed[k.code]) return true; }
    return false;
  },
  // v9.2 — Comprueba si un code ya está asignado a otra acción.
  // Devuelve {player, action} del conflicto o null si está libre.
  findConflict(player, action, code){
    // Ignorar tecla vacía o Escape (Escape siempre cancela el remapeo)
    if(!code || code === 'Escape') return null;
    // Buscar en el jugador indicado
    for(const a in this[player]){
      if(a === action) continue;
      for(const k of this[player][a]){
        if(k.code === code) return { player, action: a };
      }
    }
    // Buscar en el otro jugador (p. ej. reasignar flecha izq en p2
    // cuando p1 ya la usa)
    const otherPlayer = (player === 'p1') ? 'p2' : 'p1';
    for(const a in this[otherPlayer]){
      for(const k of this[otherPlayer][a]){
        if(k.code === code) return { player: otherPlayer, action: a };
      }
    }
    return null;
  },
  save(){
    try {
      const data = { p1: this.p1, p2: this.p2, _v: 2 };
      localStorage.setItem('emoShift_controls_v3', JSON.stringify(data));
    } catch(e){}
  },
  load(){
    try {
      const s = localStorage.getItem('emoShift_controls_v3');
      if(!s) return;
      const d = JSON.parse(s);
      // v9.2: si el esquema es viejo (strings sueltos), migrar
      if(d && d._v === 2){
        if(d.p1) this.p1 = { ...this.p1, ...d.p1 };
        if(d.p2) this.p2 = { ...this.p2, ...d.p2 };
      } else {
        // Migración legacy: convertir arrays de strings a arrays de {code,label}
        this._migrateFromV1(d);
      }
    } catch(e){}
  },
  // Convierte esquema viejo (array de e.key.toLowerCase()) a esquema
  // v9.2 (array de {code,label}). Solo se llama si el guardado es viejo.
  _migrateFromV1(d){
    if(!d) return;
    if(d.p1){
      for(const a in d.p1){
        if(Array.isArray(d.p1[a])){
          this.p1[a] = d.p1[a].map(k => {
            const code = _legacyKeyToCode(k);
            return { code, label: codeToLabel(code) };
          });
        }
      }
    }
    if(d.p2){
      for(const a in d.p2){
        if(Array.isArray(d.p2[a])){
          this.p2[a] = d.p2[a].map(k => {
            const code = _legacyKeyToCode(k);
            return { code, label: codeToLabel(code) };
          });
        }
      }
    }
  },
  reset(){
    this.p1 = {
      left:   [{code:'KeyA', label:'A'}],
      right:  [{code:'KeyD', label:'D'}],
      up:     [{code:'KeyW', label:'W'}],
      down:   [{code:'KeyS', label:'S'}],
      jump:   [{code:'Space', label:'ESPACIO'}],
      dash:   [{code:'ShiftLeft', label:'SHIFT'}],
      crouch: [{code:'ControlLeft', label:'CTRL'}],
      interact:[{code:'KeyE', label:'E'}],
      emotion1:[{code:'Digit1', label:'1'}],
      emotion2:[{code:'Digit2', label:'2'}],
      emotion3:[{code:'Digit3', label:'3'}],
      emotion4:[{code:'Digit4', label:'4'}],
      pause:  [{code:'Escape', label:'ESC'}],
      respawn:[{code:'KeyR', label:'R'}],
      inventory:[{code:'Tab', label:'TAB'}, {code:'KeyI', label:'I'}],
      potion: [{code:'KeyP', label:'P'}],
    };
    this.p2 = {
      left:   [{code:'ArrowLeft', label:'←'}],
      right:  [{code:'ArrowRight', label:'→'}],
      up:     [{code:'ArrowUp', label:'↑'}],
      down:   [{code:'ArrowDown', label:'↓'}],
      jump:   [{code:'Enter', label:'ENTER'}],
      dash:   [{code:'NumpadDivide', label:'/'}],
      crouch: [{code:'NumpadDecimal', label:'.'}],
      interact:[{code:'Comma', label:','}],
      emotion1:[{code:'Numpad1', label:'NUM1'}],
      emotion2:[{code:'Numpad2', label:'NUM2'}],
      emotion3:[{code:'Numpad3', label:'NUM3'}],
      emotion4:[{code:'Numpad4', label:'NUM4'}],
      pause:  [],
      respawn:[{code:'Numpad0', label:'NUM0'}],
      inventory:[],
      potion: [],
    };
    this.save();
  }
};

// Mapea claves legacy (e.key.toLowerCase()) a códigos físicos event.code.
// Tabla de equivalencias aproximadas. Si no se encuentra, devuelve la
// clave original como code (no falla, pero puede no coincidir en algunos
// teclados).
function _legacyKeyToCode(k){
  if(!k) return '';
  const map = {
    'a':'KeyA','b':'KeyB','c':'KeyC','d':'KeyD','e':'KeyE','f':'KeyF','g':'KeyG',
    'h':'KeyH','i':'KeyI','j':'KeyJ','k':'KeyK','l':'KeyL','m':'KeyM','n':'KeyN',
    'o':'KeyO','p':'KeyP','q':'KeyQ','r':'KeyR','s':'KeyS','t':'KeyT','u':'KeyU',
    'v':'KeyV','w':'KeyW','x':'KeyX','y':'KeyY','z':'KeyZ',
    '0':'Digit0','1':'Digit1','2':'Digit2','3':'Digit3','4':'Digit4',
    '5':'Digit5','6':'Digit6','7':'Digit7','8':'Digit8','9':'Digit9',
    ' ':'Space',
    'arrowleft':'ArrowLeft','arrowright':'ArrowRight','arrowup':'ArrowUp','arrowdown':'ArrowDown',
    'shift':'ShiftLeft','control':'ControlLeft','alt':'AltLeft',
    'escape':'Escape','enter':'Enter','tab':'Tab','backspace':'Backspace',
    'numpad0':'Numpad0','numpad1':'Numpad1','numpad2':'Numpad2','numpad3':'Numpad3',
    'numpad4':'Numpad4','numpad5':'Numpad5','numpad6':'Numpad6','numpad7':'Numpad7',
    'numpad8':'Numpad8','numpad9':'Numpad9',
    '/':'NumpadDivide','.':'NumpadDecimal',',':'Comma',
  };
  return map[k] || ('Key' + k.toUpperCase());
}

Controls.load();
