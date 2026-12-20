/* ============================================================
   EMO-SHIFT TRAVEL v9.0 — MÓDULO 5: GUARDARROPA DE NARA
   ------------------------------------------------------------
   Nara ahora es el sprite REAL del autor (GIFs → RLE en
   05_nara_data.js; motor en 05c2_sprite_engine.js). Este módulo
   define SOLO el guardarropa: qué puede ponerse y cuánto cuesta.

   CATEGORÍAS (se muestran en 23_customize.js):
     outfit — atuendos completos: son la ropa ACTUAL de Nara con
              otros colores/cortes (sin bordados ni capas raras).
     scarf  — color de bufanda (default = reactiva a la emoción).
     hat    — gorros discretos que sí encajan con el estilo pixel.

   PARA AÑADIR ROPA NUEVA:
   1. Añade la paleta del outfit/scarf en 05_nara_data.js.
   2. Añade su entrada aquí con nombre y coste. Nada más: la
      pantalla de personalización la lista automáticamente.
   ============================================================ */
"use strict";

// ------------------------------------------------------------
// GUARDARROPA — id -> { name, cost }  (las paletas de color viven
// en NARA_DATA.outfits / NARA_DATA.scarves, 05_nara_data.js)
// ------------------------------------------------------------
const WARDROBE = {
  // --- Atuendos (recolor de la ropa real de Nara) ---
  outfit: [
    { id:'standard',     name:'Reactiva (emoción)', cost:0   },
    { id:'longcoat',     name:'Abrigo largo',       cost:60  },
    { id:'shortjacket',  name:'Chaqueta corta',     cost:60  },
    { id:'vest',         name:'Chaleco vintage',    cost:80  },
    { id:'hoodie',       name:'Buzo del andén',     cost:100 },
    { id:'berry',        name:'Vestido baya',       cost:120 },
    { id:'station',      name:'Uniforme de estación', cost:150 },
    { id:'starnight',    name:'Noche estrellada',   cost:200 },
  ],
  // --- Bufandas (default = cambia de color con la emoción) ---
  scarf: [
    { id:'default', name:'Reactiva (emoción)', cost:0  },
    { id:'red',     name:'Roja',               cost:30 },
    { id:'blue',    name:'Azul',               cost:30 },
    { id:'green',   name:'Verde',              cost:30 },
    { id:'gold',    name:'Dorada',             cost:100},
    { id:'purple',  name:'Púrpura',            cost:60 },
    { id:'winter',  name:'Nieve',              cost:80 },
  ],
  // --- Gorros y accesorios de cabeza (anclados a head en 43_nara_rework.js) ---
  hat: [
    { id:'none',   name:'Sin gorro',        cost:0   },
    { id:'cap',    name:'Gorra del andén',  cost:0   },
    { id:'beanie', name:'Gorro de lana',    cost:50  },
    { id:'flower', name:'Flor',             cost:80  },
    { id:'crown',  name:'Corona',           cost:300 },
    { id:'halo',   name:'Aureola',          cost:400 },
  ],
  // --- Espalda (capa behind_body anclada a back en 43_nara_rework.js) ---
  back: [
    { id:'none',     name:'Sin mochila',      cost:0 },
    { id:'backpack', name:'Mochila de viaje', cost:0 },
  ],
};

// Alias histórico usado por 13_ui_helpers (unlockRandomAccessory).
const ACCESSORIES = WARDROBE;

// Nombres legibles de outfits/scarves (NARA_DATA trae los suyos;
// se usan como respaldo si una entrada no está en WARDROBE)
const OUTFIT_NAMES = NARA_DATA.outfitNames || {};
const SCARF_NAMES  = NARA_DATA.scarfNames  || {};

// Look fijo del Jugador 2 (co-op) — buzo + bufanda azul para distinguirlo
const P2_LOOK = { outfit:'hoodie', scarf:'blue', hat:'none', back:'none' };

// Look por defecto del Jugador 1
const DEFAULT_LOOK = { outfit:'standard', scarf:'default', hat:'none', back:'backpack' };

// ------------------------------------------------------------
// UTILIDADES DE COLOR (las usaba el chibi; siguen disponibles)
// ------------------------------------------------------------
// Oscurece un color hex (factor 0..1)
function shadeHex(hex, f){
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.round(((n>>16)&255)*f));
  const g = Math.max(0, Math.round(((n>>8)&255)*f));
  const b = Math.max(0, Math.round((n&255)*f));
  return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1);
}

// Busca la definición de una prenda por categoría e id
function wardrobeItem(cat, id){
  const list = WARDROBE[cat] || [];
  for(const it of list) if(it.id === id) return it;
  return list[0];
}

// ------------------------------------------------------------
// COMPATIBILIDAD: builds viejas guardaban claves del chibi
// (top/pants/shoe/...). Se convierten al nuevo formato.
// ------------------------------------------------------------
function migrateOldLook(acc){
  if(!acc) return DEFAULT_LOOK;
  if(acc.outfit) return acc;               // ya es formato nuevo
  const out = { outfit:'standard', scarf:'default', hat:'none' };
  // bufandas viejas: red/blue/green/gold/purple existen igual en v9
  if(acc.scarf && acc.scarf !== 'default') out.scarf = acc.scarf;
  if(acc.hat && HATS[acc.hat]) out.hat = acc.hat;
  return out;
}

// Índice de frame discreto según el estado (misma cadencia que v4).
// La animación REAL la resuelve SpriteEngine.drawNara; esto queda
// para las miniaturas del menú de personalización si hacen falta.
function naraFrameIndex(state, frame){
  switch(state){
    case 'idle': return (Math.sin(frame*0.05) > 0.55) ? 1 : 0;
    case 'walk': return Math.floor(frame/7) % 4;
    case 'run':  return Math.floor(frame/4) % 4;
    default: return 0;
  }
}
