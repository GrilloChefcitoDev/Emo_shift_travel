/* ============================================================
   EMO-SHIFT TRAVEL v9.2 — MÓDULO 6: ESTADO DEL JUEGO
   ------------------------------------------------------------
   v9.2 — Persistencia robusta:
   • SAVE_VERSION dentro del blob de ajustes. Si la versión no
     coincide con la actual, se descartan los datos viejos y se
     arranca con valores seguros (no se "intenta migrar" todo).
   • Cada clave se valida: tipos esperados, rangos razonables y
     arrays con la estructura correcta. Si una clave está corrupta
     o fuera de rango, se restaura el valor por defecto.
   • Toda escritura va envuelta en try/catch para que cuota
     agotada o almacenamiento bloqueado no rompa el juego.
   • saveGame() ahora guarda un único blob "emoShift_v9_save"
     con versión incluida, además de las claves legacy para no
     romper guardados antiguos (se leen al arrancar y se migran).
   ============================================================ */
"use strict";

const SAVE_VERSION = 11;   // Pulido integral: añade seenCinematics, socialTalked, contentWarningAccepted, softenIntenseScenes, skipSeenCinematics (compatible v1..v11)
const SAVE_KEY = 'emoShift_v9_save';

const Game = {
  state: 'menu', currentLevel: null, levelKey: null,
  difficulty: 'normal',
  unlockedLevels: ['L1'],
  completedLevels: [],
  coopMode: false,
  onlineCoop: false,
  // El modo no se persiste: iniciar o reanudar desde el menú siempre es P1.
  sessionMode: 'single',
  coopWipe: false,   // v9.3: ambos cayeron → respawn conjunto en checkpoint
  time: 0,
  levelTime: 0,
  fragmentsCollected: 0, fragmentsTotal: 0,
  keepsakes: [], keepsakesFound: [],
  camera: { x:0, y:0, shake:0 },
  particles: [], echoes: [], enemyProjectiles: [], fragments: [], checkpoints: [],
  steamColumns: {}, valveState: {},
  tileState: [],
  rebuildEffect: 0,
  exitAnim: null,
  _completingLevel: false,
  memoryPoints: 0,
  totalFragments: 0,
  settings: { musicVol:0.5, sfxVol:0.8, shakeAmount:0.8, assistJump:0, showFps:false, reduceFx:false, debugMode:false, textSpeed:'normal', qteMode:'normal', softenIntenseScenes:false, skipSeenCinematics:false },
  accessory: { outfit:'standard', scarf:'default', hat:'none', back:'backpack' },
  unlockedAccessories: { outfit:['standard'], scarf:['default'], hat:['none','cap'], back:['none','backpack'] },
  upgrades: { dashRange:0, doubleJump:0, slowFall:0, revealRadius:0, maxHp:0, cooldown:0 },
  // v9.6 — Tiendas: inventario de consumibles comprados (clave → count).
  // Se gastan al usar (P=poción, T=escudo, etc.). Pendiente: tecla de uso.
  inventory: { potion:0, shield:0, extra_life:0 },
  // v9.6 — Registro de items comprados (para oneTime=true). Clave = item.id.
  purchasedItems: {},
  // v9.7 — Recuerdos desbloqueados al completar nivel con TODOS los
  // fragmentos. Clave = levelKey, valor = true. Persiste en save.
  unlockedMemories: {},
  // v11 — NPC del hermano: niveles donde ya hablaste con él.
  brotherTalked: {},
  // v11 — Intros de jefes ya vistas (no se repiten en reintento).
  bossIntroSeen: {},
  // P04 (CRT-01) — Persistencia de Bestiario y Fragmentos de Lore
  bestiaryData: {},
  loreFragmentsData: {},
  // Reconstrucción v2 — Decisiones narrativas, registro de conversaciones, almas perdidas e interludios
  decisions: {},
  dialogueLog: [],
  soulsMet: {},
  hospitalInterludesSeen: {},
  seenCinematics: {},
  socialTalked: {},
  contentWarningAccepted: false,
  // v11 — Diálogo activo (cola de líneas + índice).
  dialogueQueue: null,
  dialogueIndex: 0,
  achievements: {},
  fps: 0, fpsAccum: 0, fpsCount: 0,
  bestTimes: {},
  stats: { deaths:0, fragments:0, startTime:0, levelsCompleted:0, bossesDefeated:0 },
};

// Fuente única del estado co-op; conserva las flags legacy como espejo.
function setSessionMode(mode){
  const valid = ['single','local-coop','online-coop'];
  const next = valid.includes(mode) ? mode : 'single';
  Game.sessionMode = next;
  Game.coopMode = next !== 'single';
  Game.onlineCoop = next === 'online-coop';
  Game.coopWipe = false;
  if(typeof Player2 !== 'undefined') Player2.active = next !== 'single';
  const hud = document.getElementById('p2Hud');
  if(hud && Game.currentLevel) hud.classList.toggle('show', next !== 'single');
  return next;
}

const ACHIEVEMENTS = [
  {id:'first_fragment', name:'Primer recuerdo', desc:'Recoge tu primer fragmento de memoria', icon:'◆'},
  {id:'first_level', name:'Primer paso', desc:'Completa el primer nivel', icon:'▶'},
  {id:'first_boss', name:'Cazador de ecos', desc:'Derrota al primer jefe', icon:'★'},
  {id:'no_death', name:'Intocable', desc:'Completa un nivel sin morir', icon:'♡'},
  {id:'all_fragments', name:'Coleccionista', desc:'Recoge todos los fragmentos de un nivel', icon:'◇'},
  {id:'explorer', name:'Explorador', desc:'Encuentra un nivel secreto', icon:'✦'},
  {id:'all_levels', name:'Maestro del viaje', desc:'Completa todos los niveles', icon:'♛'},
  {id:'speedrun', name:'Velocista', desc:'Completa un nivel en menos de 90 segundos', icon:'⚡'},
  {id:'perfectionist', name:'Perfeccionista', desc:'Desbloquea todas las mejoras', icon:'✧'},
  {id:'game_complete', name:'Reencuentro', desc:'Completa el juego', icon:'❤'},
  {id:'impecable', name:'Sin una marca', desc:'Vence a un jefe sin recibir daño', icon:'◉'},
  {id:'all_bosses', name:'Domador de ecos', desc:'Derrota a los 4 jefes', icon:'✪'},
  {id:'rutas', name:'Caminante', desc:'Completa una ruta alternativa', icon:'⚑'},
  {id:'todas_rutas', name:'Cartógrafo', desc:'Completa las 2 rutas alternativas', icon:'☼'},
  {id:'secretista', name:'Secretista', desc:'Completa los 6 niveles secretos', icon:'☾'},
  {id:'saltarines', name:'Impulso', desc:'Usa 10 resortes', icon:'☂'},
  {id:'demolidor', name:'Demolidor', desc:'Rompe 15 cristales frágiles', icon:'✂'},
  {id:'puzzlero', name:'Mente abierta', desc:'Activa 5 botones de compuerta', icon:'⌘'},
  {id:'cazador', name:'Cazador de sombras', desc:'Destruye 30 criaturas con dash', icon:'◈'},
  {id:'perseverante', name:'Resistente', desc:'Caes 20 veces y sigues viajando', icon:'♥'},
  {id:'fragmento100', name:'Memoria total', desc:'Recoge 100 fragmentos en total', icon:'☀'},
  {id:'finales', name:'Todas las despedidas', desc:'Descubre los 3 finales del viaje', icon:'♪'},
];

const UPGRADES = {
  dashRange: { name:'Dash extendido', desc:'Aumenta el alcance del dash de Ira', maxLevel:3, costs:[50,100,200] },
  doubleJump: { name:'Salto mejorado', desc:'Aumenta la altura del doble salto de Alegría', maxLevel:3, costs:[50,100,200] },
  slowFall: { name:'Caída lenta', desc:'Reduce la velocidad de caída con Calma', maxLevel:3, costs:[40,80,160] },
  revealRadius: { name:'Visión ampliada', desc:'Revela un área mayor con Miedo', maxLevel:2, costs:[60,120] },
  maxHp: { name:'Vitalidad', desc:'+1 de vida máxima', maxLevel:3, costs:[80,160,300] },
  cooldown: { name:'Recarga rápida', desc:'Reduce el cooldown del dash', maxLevel:3, costs:[60,120,200] },
};

// P04 (ALT-01): Fuente única de coste para mejoras (compartida por Menú Mejoras y Tienda)
function getUpgradeCost(upgradeKey, level){
  const up = UPGRADES[upgradeKey];
  if(!up) return 0;
  const lvl = (typeof level === 'number') ? level : (Game.upgrades[upgradeKey] || 0);
  if(lvl >= up.maxLevel) return null;
  return up.costs[lvl] != null ? up.costs[lvl] : up.costs[up.costs.length - 1];
}

// ============================================================
// v9.6 — TIENDAS: configuración centralizada de máquinas expendedoras
// ------------------------------------------------------------
// SHOP_ITEMS: catálogo de todo lo vendible. Cada item:
//   id        : clave única
//   name      : nombre visible
//   desc      : descripción corta (1-2 líneas)
//   price     : coste en memoryPoints
//   category  : 'upgrade' | 'consumable' | 'cosmetic'
//   kind      : sub-tipo ('upgrade' = sube nivel de UPGRADES[id.upgradeKey])
//              ('consumable' = añade a Game.inventory y se gasta al usar)
//              ('cosmetic' = desbloquea accesorio en unlockedAccessories)
//   oneTime   : true → solo comprable una vez (cosméticos, fragmentos extra)
//   effect    : explicación legible del efecto (para el HUD)
//   icon      : emoji o símbolo para mostrar en la tarjeta
// ============================================================
const SHOP_ITEMS = [
  // --- MEJORAS DE PODERES (suben nivel de UPGRADES existentes) ---
  { id:'up_dashRange',    name:'Dash +alcance',     desc:'El dash de Ira llega más lejos.', price:80,  category:'upgrade', kind:'upgrade', upgradeKey:'dashRange',   icon:'»' },
  { id:'up_cooldown',     name:'Dash recarga',      desc:'Reduce el cooldown del dash de Ira.', price:80,  category:'upgrade', kind:'upgrade', upgradeKey:'cooldown',    icon:'⚡' },
  { id:'up_doubleJump',   name:'Doble salto +alto', desc:'El doble salto de Alegría sube más.', price:90,  category:'upgrade', kind:'upgrade', upgradeKey:'doubleJump',  icon:'↑' },
  { id:'up_slowFall',     name:'Caída lenta+',      desc:'Calma flota más rato al caer.', price:70,  category:'upgrade', kind:'upgrade', upgradeKey:'slowFall',    icon:'~' },
  { id:'up_revealRadius', name:'Visión Miedo+',     desc:'Miedo revela plataformas ocultas en mayor radio.', price:90,  category:'upgrade', kind:'upgrade', upgradeKey:'revealRadius', icon:'◉' },
  { id:'up_maxHp',        name:'+Vida máxima',      desc:'+1 punto de vida permanente.', price:120, category:'upgrade', kind:'upgrade', upgradeKey:'maxHp',       icon:'♥' },

  // --- CONSUMIBLES (recursos puntuales, se guardan en Game.inventory) ---
  { id:'c_potion',        name:'Poción',            desc:'Recupera toda la vida al instante.', price:30,  category:'consumable', kind:'consumable', consumableKey:'potion',    icon:'⚗' },
  { id:'c_shield',        name:'Escudo',             desc:'Absorbe el próximo golpe (1 uso).', price:50,  category:'consumable', kind:'consumable', consumableKey:'shield',    icon:'◊' },
  { id:'c_extra_life',    name:'Vida extra',         desc:'Reaparece con vida plena si mueres (1 uso).', price:100, category:'consumable', kind:'consumable', consumableKey:'extra_life', icon:'♡' },

  // --- COSMÉTICOS (desbloquean accesorios; oneTime=true) ---
  { id:'cos_scarf_purple', name:'Bufanda Púrpura',  desc:'Desbloquea la bufanda púrpura.', price:60,  category:'cosmetic', kind:'cosmetic', cosmeticCat:'scarf',  cosmeticId:'purple', oneTime:true, icon:'◢' },
  { id:'cos_scarf_winter', name:'Bufanda Nieve',    desc:'Desbloquea la bufanda blanca nieve.', price:80,  category:'cosmetic', kind:'cosmetic', cosmeticCat:'scarf',  cosmeticId:'winter', oneTime:true, icon:'◇' },
  { id:'cos_hat_beanie',  name:'Gorro de lana',     desc:'Desbloquea el gorro de lana.', price:50,  category:'cosmetic', kind:'cosmetic', cosmeticCat:'hat',   cosmeticId:'beanie', oneTime:true, icon:'⌂' },
  { id:'cos_hat_flower',  name:'Flor',               desc:'Desbloquea la flor en el pelo.', price:80,  category:'cosmetic', kind:'cosmetic', cosmeticCat:'hat',   cosmeticId:'flower', oneTime:true, icon:'✿' },
  { id:'cos_outfit_hoodie', name:'Buzo del andén',  desc:'Desbloquea el buzo como atuendo.', price:100, category:'cosmetic', kind:'cosmetic', cosmeticCat:'outfit', cosmeticId:'hoodie', oneTime:true, icon:'▼' },
];

// ============================================================
// v9.2 — VALIDACIÓN DE GUARDADO
// Helpers que validan y "normalizan" cada campo al cargar. Si un
// dato está corrupto o fuera de rango, se usa el valor por defecto.
// ============================================================
function _isNum(v, min, max){ return typeof v === 'number' && !isNaN(v) && v >= min && v <= max; }
function _isStr(v){ return typeof v === 'string' && v.length > 0 && v.length < 64; }
function _isArr(v){ return Array.isArray(v); }
function _isObj(v){ return v && typeof v === 'object' && !Array.isArray(v); }
function _clamp(v, min, max){ return Math.max(min, Math.min(max, v)); }

// Carga y valida todo el blob. Si la versión no coincide o el blob
// está corrupto, restaura valores seguros sin bloquear el arranque.
function loadGameSave(){
  try {
    // 1) Leer blob unificado v9.2
    let blob = null;
    const raw = localStorage.getItem(SAVE_KEY);
    if(raw){
      blob = JSON.parse(raw);
      // P04 (CRT-04): Migración compatible — aceptar versiones conocidas en lugar de borrar todo
      if(!blob || typeof blob.version !== 'number' || blob.version < 1 || blob.version > SAVE_VERSION){
        blob = null;
      }
    }
    // 2) Fallback: leer claves legacy v3_* (escritas por versiones
    //    anteriores) y reconstruir un blob. Es migración legacy.
    if(!blob){
      blob = migrateLegacySave();
    }

    // 3) Validar y aplicar cada campo
    if(_isObj(blob.settings)){
      const s = blob.settings;
      if(_isNum(s.musicVol, 0, 1)) Game.settings.musicVol = s.musicVol;
      if(_isNum(s.sfxVol, 0, 1)) Game.settings.sfxVol = s.sfxVol;
      if(_isNum(s.shakeAmount, 0, 1.5)) Game.settings.shakeAmount = s.shakeAmount;
      if(_isNum(s.assistJump, 0, 1)) Game.settings.assistJump = s.assistJump;
      if(typeof s.showFps === 'boolean') Game.settings.showFps = s.showFps;
      if(typeof s.reduceFx === 'boolean') Game.settings.reduceFx = s.reduceFx;
      if(typeof s.debugMode === 'boolean') Game.settings.debugMode = s.debugMode;
      if(['slow','normal','fast'].includes(s.textSpeed)) Game.settings.textSpeed = s.textSpeed;
      if(['normal','extended','hold','auto'].includes(s.qteMode)) Game.settings.qteMode = s.qteMode;
      if(typeof s.softenIntenseScenes === 'boolean') Game.settings.softenIntenseScenes = s.softenIntenseScenes;
      if(typeof s.skipSeenCinematics === 'boolean') Game.settings.skipSeenCinematics = s.skipSeenCinematics;
    }

    if(_isArr(blob.unlockedLevels)){
      Game.unlockedLevels = ['L1'];
      for(const k of blob.unlockedLevels){
        if(_isStr(k) && LEVELS && LEVELS[k] && !Game.unlockedLevels.includes(k)){
          Game.unlockedLevels.push(k);
        }
      }
    }

    if(_isArr(blob.completedLevels)){
      Game.completedLevels = blob.completedLevels.filter(k => _isStr(k) && LEVELS && LEVELS[k]);
    }
    if(_isArr(blob.keepsakesFound)){
      Game.keepsakesFound=[...new Set(blob.keepsakesFound.filter(k=>typeof k==='string'&&/^[LS]\d+:[0-9]+:[0-9]+$/.test(k)))];
    }

    if(_isObj(blob.accessory)){
      if(_isStr(blob.accessory.outfit) && NARA_DATA.outfits[blob.accessory.outfit])
        Game.accessory.outfit = blob.accessory.outfit;
      if(_isStr(blob.accessory.scarf) && NARA_DATA.scarves[blob.accessory.scarf])
        Game.accessory.scarf = blob.accessory.scarf;
      if(_isStr(blob.accessory.hat) && HATS[blob.accessory.hat])
        Game.accessory.hat = blob.accessory.hat;
      if(_isStr(blob.accessory.back) && ['none','backpack'].includes(blob.accessory.back))
        Game.accessory.back = blob.accessory.back;
    }

    if(_isObj(blob.unlockedAccessories)){
      for(const cat of ['outfit','scarf','hat','back']){
        if(_isArr(blob.unlockedAccessories[cat])){
          Game.unlockedAccessories[cat] = blob.unlockedAccessories[cat].filter(
            k => _isStr(k) && (
              (cat === 'outfit' && NARA_DATA.outfits[k]) ||
              (cat === 'scarf' && NARA_DATA.scarves[k]) ||
              (cat === 'hat' && HATS[k]) ||
              (cat === 'back' && ['none','backpack'].includes(k))
            )
          );
          // Garantizar que el DEFAULT esté siempre presente
          const def = (cat === 'outfit' ? 'standard' : (cat === 'scarf' ? 'default' : 'none'));
          if(!Game.unlockedAccessories[cat].includes(def)) Game.unlockedAccessories[cat].unshift(def);
          if(cat === 'back' && !Game.unlockedAccessories.back.includes('backpack')) Game.unlockedAccessories.back.push('backpack');
        }
      }
    }

    if(_isObj(blob.upgrades)){
      for(const k in Game.upgrades){
        const max = (UPGRADES[k] ? UPGRADES[k].maxLevel : 3);
        if(_isNum(blob.upgrades[k], 0, max)){
          Game.upgrades[k] = Math.floor(blob.upgrades[k]);
        }
      }
    }

    // v9.6 — Inventario de consumibles y registro de compras oneTime
    if(_isObj(blob.inventory)){
      for(const k in Game.inventory){
        if(_isNum(blob.inventory[k], 0, 999)){
          Game.inventory[k] = Math.floor(blob.inventory[k]);
        }
      }
    }
    if(_isObj(blob.purchasedItems)){
      Game.purchasedItems = {};
      for(const id in blob.purchasedItems){
        // Solo marcar como comprado si el item existe en SHOP_ITEMS
        if(SHOP_ITEMS.find(it => it.id === id) && blob.purchasedItems[id] === true){
          Game.purchasedItems[id] = true;
        }
      }
    }
    // v9.7 — Recuerdos desbloqueados (levelKey → true)
    if(_isObj(blob.unlockedMemories)){
      Game.unlockedMemories = {};
      for(const lvl in blob.unlockedMemories){
        if(typeof blob.unlockedMemories[lvl] === 'boolean' && LEVELS && LEVELS[lvl]){
          Game.unlockedMemories[lvl] = blob.unlockedMemories[lvl];
        }
      }
    }
    // v11 — NPC del hermano + intros de jefes vistas
    if(_isObj(blob.brotherTalked)){
      Game.brotherTalked = {};
      for(const lvl in blob.brotherTalked){
        if(typeof blob.brotherTalked[lvl] === 'boolean' && LEVELS && LEVELS[lvl]){
          Game.brotherTalked[lvl] = blob.brotherTalked[lvl];
        }
      }
    }
    if(_isObj(blob.bossIntroSeen)){
      Game.bossIntroSeen = {};
      for(const lvl in blob.bossIntroSeen){
        if(typeof blob.bossIntroSeen[lvl] === 'boolean' && LEVELS && LEVELS[lvl]){
          Game.bossIntroSeen[lvl] = blob.bossIntroSeen[lvl];
        }
      }
    }
    // P04 (CRT-01): Restaurar Bestiario y Fragmentos de Lore
    if(_isObj(blob.bestiaryData)){
      Game.bestiaryData = {};
      for(const sp in blob.bestiaryData){
        if(_isStr(sp) && _isObj(blob.bestiaryData[sp])){
          Game.bestiaryData[sp] = blob.bestiaryData[sp];
        }
      }
    }
    if(_isObj(blob.loreFragmentsData)){
      Game.loreFragmentsData = {};
      for(const fid in blob.loreFragmentsData){
        if(_isStr(fid) && _isObj(blob.loreFragmentsData[fid])){
          Game.loreFragmentsData[fid] = blob.loreFragmentsData[fid];
        }
      }
    }
    if(_isObj(blob.decisions)){
      Game.decisions = {};
      for(const dk in blob.decisions){
        if(_isStr(dk) && _isStr(blob.decisions[dk])) Game.decisions[dk] = blob.decisions[dk];
      }
    }
    if(_isArr(blob.dialogueLog)){
      Game.dialogueLog = blob.dialogueLog.filter(e => _isObj(e) && _isStr(e.speaker) && _isStr(e.text)).slice(-60);
    }
    if(_isObj(blob.soulsMet)){
      Game.soulsMet = {};
      for(const sk in blob.soulsMet){
        if(_isStr(sk) && blob.soulsMet[sk] === true) Game.soulsMet[sk] = true;
      }
    }
    if(_isObj(blob.hospitalInterludesSeen)){
      Game.hospitalInterludesSeen = {};
      for(const hk in blob.hospitalInterludesSeen){
        if(_isStr(hk) && blob.hospitalInterludesSeen[hk] === true) Game.hospitalInterludesSeen[hk] = true;
      }
    }
    if(_isObj(blob.seenCinematics)){
      Game.seenCinematics = {};
      for(const ck in blob.seenCinematics){
        if(_isStr(ck) && blob.seenCinematics[ck] === true) Game.seenCinematics[ck] = true;
      }
    }
    if(_isObj(blob.socialTalked)){
      Game.socialTalked = {};
      for(const stk in blob.socialTalked){
        if(_isStr(stk) && _isNum(blob.socialTalked[stk], 0, 999)) Game.socialTalked[stk] = blob.socialTalked[stk];
      }
    }
    if(typeof blob.contentWarningAccepted === 'boolean'){
      Game.contentWarningAccepted = blob.contentWarningAccepted;
    }

    if(_isNum(blob.memoryPoints, 0, 999999)) Game.memoryPoints = Math.floor(blob.memoryPoints);
    if(_isNum(blob.totalFragments, 0, 999999)) Game.totalFragments = Math.floor(blob.totalFragments);

    if(_isObj(blob.achievements)){
      Game.achievements = {};
      for(const id in blob.achievements){
        if(ACHIEVEMENTS.find(a => a.id === id) && _isObj(blob.achievements[id])){
          Game.achievements[id] = { unlocked: true, time: Number(blob.achievements[id].time) || Date.now() };
        }
      }
    }

    // Al actualizar la campaña, conserva el avance previo abriendo las
    // salidas que ya ganó el jugador desde cada nivel completado.
    for(const done of Game.completedLevels){
      const level=LEVELS[done];
      const declared=level&&Object.prototype.hasOwnProperty.call(level,'next')?level.next:LEVEL_NEXT?.[done];
      const nexts=Array.isArray(declared)?declared:(declared?[declared]:[]);
      for(const next of nexts)if(LEVELS[next]&&!Game.unlockedLevels.includes(next))Game.unlockedLevels.push(next);
    }
    setSessionMode('single');

    if(_isObj(blob.stats)){
      const s = blob.stats;
      if(_isNum(s.deaths, 0, 999999)) Game.stats.deaths = Math.floor(s.deaths);
      if(_isNum(s.fragments, 0, 999999)) Game.stats.fragments = Math.floor(s.fragments);
      if(_isNum(s.startTime, 0, Date.now()+1e9)) Game.stats.startTime = s.startTime;
      if(_isNum(s.levelsCompleted, 0, 999)) Game.stats.levelsCompleted = Math.floor(s.levelsCompleted);
      if(_isNum(s.bossesDefeated, 0, 999)) Game.stats.bossesDefeated = Math.floor(s.bossesDefeated);
      // stats opcionales (dashKills, bossHits, springs, buttons, brittle, emotionSwitches)
      for(const k of ['dashKills','bossHits','springs','buttons','brittle','emotionSwitches','waveBoosts']){
        if(_isNum(s[k], 0, 999999)) Game.stats[k] = Math.floor(s[k]);
      }
      // P04 (CRT-05): Restaurar finales vistos y jefes derrotados para logros persistentes
      if(_isObj(s.endingsSeen)){
        Game.stats.endingsSeen = {};
        for(const endKey of ['A','B','C']){
          if(s.endingsSeen[endKey] === true) Game.stats.endingsSeen[endKey] = true;
        }
      }
      if(_isObj(s.bossTypes)){
        Game.stats.bossTypes = {};
        for(const bt of ['menor','guardian','espejo','final']){
          if(s.bossTypes[bt] === true) Game.stats.bossTypes[bt] = true;
        }
      }
    }
    if(_isObj(blob.bestTimes)){
      Game.bestTimes = {};
      for(const lvl in blob.bestTimes){
        if(LEVELS && LEVELS[lvl] && _isNum(blob.bestTimes[lvl], 0.01, 864000)){
          Game.bestTimes[lvl] = Math.round(blob.bestTimes[lvl] * 100) / 100;
        }
      }
    }
  } catch(e){
    // Cualquier error (JSON inválido, cuota, etc.): arranca con valores seguros
    console.warn('[EMO-SHIFT] No se pudo cargar el guardado:', e);
  }
}

// Lee las claves legacy v3_* dejadas por versiones anteriores y las
// empaqueta en un blob v9.2. Es migración de un solo sentido.
function migrateLegacySave(){
  const blob = { version: SAVE_VERSION, settings:{}, unlockedLevels:[], completedLevels:[],
                 accessory:{}, unlockedAccessories:{}, upgrades:{}, achievements:{}, stats:{},
                 memoryPoints:0, totalFragments:0,
                 // v9.6 — Tiendas: campos nuevos con valores por defecto
                 inventory:{}, purchasedItems:{} };
  try {
    const get = (k) => { try { return localStorage.getItem(k); } catch(e){ return null; } };
    const s = get('emoShift_v3_settings');
    if(s) blob.settings = JSON.parse(s);
    const u = get('emoShift_v3_unlocked');
    if(u) blob.unlockedLevels = JSON.parse(u);
    const c = get('emoShift_v3_completed');
    if(c) blob.completedLevels = JSON.parse(c);
    const a = get('emoShift_v3_accessory');
    if(a) blob.accessory = JSON.parse(a);
    const ua = get('emoShift_v3_unl_accessories');
    if(ua) blob.unlockedAccessories = JSON.parse(ua);
    const up = get('emoShift_v3_upgrades');
    if(up) blob.upgrades = JSON.parse(up);
    const mp = get('emoShift_v3_memory');
    if(mp) blob.memoryPoints = parseInt(mp) || 0;
    const tf = get('emoShift_v3_total_frags');
    if(tf) blob.totalFragments = parseInt(tf) || 0;
    const ach = get('emoShift_v3_achievements');
    if(ach) blob.achievements = JSON.parse(ach);
    const st = get('emoShift_v3_stats');
    if(st) blob.stats = JSON.parse(st);
  } catch(e){
    // Si algo falla, devolver el blob vacío (valores por defecto)
  }
  return blob;
}

// Carga todo al arrancar (después de definir todas las constantes)
loadGameSave();

// Guarda TODO el progreso en localStorage como un único blob versionado.
// v9.2: además escribe las claves legacy para que una posible versión
// anterior pudiera seguirlas leyendo (compatibilidad hacia atrás).
function saveGame(){
  try {
    const blob = {
      version: SAVE_VERSION,
      settings: Game.settings,
      unlockedLevels: Game.unlockedLevels,
      completedLevels: Game.completedLevels,
      accessory: Game.accessory,
      unlockedAccessories: Game.unlockedAccessories,
      upgrades: Game.upgrades,
      // v9.6 — Tiendas: inventario de consumibles + items ya comprados
      inventory: Game.inventory,
      purchasedItems: Game.purchasedItems,
      // v9.7 — Recuerdos desbloqueados (cinemática al completar con todos los fragmentos)
      unlockedMemories: Game.unlockedMemories,
      // v11 — NPC del hermano + intros de jefes vistas
      brotherTalked: Game.brotherTalked,
      bossIntroSeen: Game.bossIntroSeen,
      bestiaryData: Game.bestiaryData || {},
      loreFragmentsData: Game.loreFragmentsData || {},
      decisions: Game.decisions || {},
      dialogueLog: (Game.dialogueLog || []).slice(-60),
      soulsMet: Game.soulsMet || {},
      hospitalInterludesSeen: Game.hospitalInterludesSeen || {},
      seenCinematics: Game.seenCinematics || {},
      socialTalked: Game.socialTalked || {},
      contentWarningAccepted: !!Game.contentWarningAccepted,
      memoryPoints: Game.memoryPoints,
      totalFragments: Game.totalFragments,
      keepsakesFound: Game.keepsakesFound,
      achievements: Game.achievements,
      bestTimes: Game.bestTimes,
      stats: Game.stats,
    };
    const json = JSON.stringify(blob);
    try {
      localStorage.setItem(SAVE_KEY, json);
    } catch(eQ){
      // Cuota agotada: aviso discreto (no bloquea la partida)
      console.warn('[EMO-SHIFT] localStorage lleno, no se pudo guardar:', eQ);
      showToast('GUARDADO', 'No se pudo guardar: almacenamiento lleno.');
    }
  } catch(e){
    console.warn('[EMO-SHIFT] saveGame falló:', e);
  }
}

// Marca un logro como conseguido (si no lo estaba), muestra el toast y guarda la partida.
function unlockAchievement(id){
  if(Game.achievements[id]) return;
  const ach = ACHIEVEMENTS.find(a => a.id === id);
  if(!ach) return;
  Game.achievements[id] = { unlocked:true, time:Date.now() };
  Audio.sfx('achievement');
  showToast('LOGRO DESBLOQUEADO', ach.name + ' — ' + ach.desc, true);
  Game.memoryPoints += 20;
  saveGame();
}

// v9.2 — Reset completo del progreso (botón en opciones, futuro).
// Limpia el blob v9 y las claves legacy. Útil si el guardado está corrupto.
function resetAllProgress(){
  try {
    localStorage.removeItem(SAVE_KEY);
    const keys = ['emoShift_v3_settings','emoShift_v3_unlocked','emoShift_v3_completed',
                  'emoShift_v3_accessory','emoShift_v3_unl_accessories','emoShift_v3_upgrades',
                  'emoShift_v3_memory','emoShift_v3_total_frags','emoShift_v3_achievements',
                  'emoShift_v3_stats','emoShift_v3_storySeen','emoShift_controls_v3'];
    for(const k of keys) localStorage.removeItem(k);
  } catch(e){}
  // Restaurar valores por defecto en runtime
  Game.unlockedLevels = ['L1'];
  Game.completedLevels = [];
  Game.memoryPoints = 0;
  Game.totalFragments = 0;
  Game.upgrades = { dashRange:0, doubleJump:0, slowFall:0, revealRadius:0, maxHp:0, cooldown:0 };
  // v9.6 — Tiendas: reset inventario y registro de compras
  Game.inventory = { potion:0, shield:0, extra_life:0 };
  Game.purchasedItems = {};
  // v9.7 — Recuerdos desbloqueados y campos extendidos (P04 ALT-02)
  Game.unlockedMemories = {};
  Game.keepsakesFound = [];
  Game.brotherTalked = {};
  Game.bossIntroSeen = {};
  Game.bestiaryData = {};
  Game.loreFragmentsData = {};
  Game.decisions = {};
  Game.dialogueLog = [];
  Game.soulsMet = {};
  Game.hospitalInterludesSeen = {};
  if(typeof Bestiary !== 'undefined') Bestiary.entries = Game.bestiaryData;
  if(typeof LoreFragments !== 'undefined') LoreFragments.discoveredFragments = Game.loreFragmentsData;
  Game.achievements = {};
  Game.levelTime = 0;
  Game.bestTimes = {};
  Game.stats = { deaths:0, fragments:0, startTime:0, levelsCompleted:0, bossesDefeated:0 };
  Game.accessory = { outfit:'standard', scarf:'default', hat:'none' };
  Game.unlockedAccessories = { outfit:['standard'], scarf:['default'], hat:['none','cap'] };
  Game.settings = { musicVol:0.5, sfxVol:0.8, shakeAmount:0.8, assistJump:0, showFps:false, reduceFx:false, debugMode:false, textSpeed:'normal', qteMode:'normal', softenIntenseScenes:false, skipSeenCinematics:false };
}

function recordNarrativeLog(speaker, text, tag){
  if(!speaker || !text) return;
  if(!Array.isArray(Game.dialogueLog)) Game.dialogueLog = [];
  const last = Game.dialogueLog[Game.dialogueLog.length - 1];
  if(last && last.speaker === speaker && last.text === text) return;
  Game.dialogueLog.push({ speaker, text, tag: tag || Game.levelKey || 'HISTORIA', ts: Date.now() });
  if(Game.dialogueLog.length > 60) Game.dialogueLog.shift();
}
