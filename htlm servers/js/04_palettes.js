/* ============================================================
   EMO-SHIFT TRAVEL v5.0 — MÓDULO 4: PALETAS DE EMOCIÓN
   ------------------------------------------------------------
   Cada emoción define los colores del MUNDO (cielo, suelo, niebla,
   aura) y de la interfaz. El personaje ahora se dibuja con sprites
   de la plantilla chibi -> ver 05_sprites.js / 05_sprites_data.js.

   PARA MODIFICAR: cambia los hex de cada emoción. 'glow' se usa
   para partículas y auras; 'ground*' para los tiles del suelo.
   ============================================================ */
"use strict";

// ============================================================
// PALETAS POR EMOCIÓN (colores del entorno + UI)
// ============================================================
const PALETTES = {
  ira:     { skin:'#f4d4a8', skinSh:'#d4a878', hair:'#c45b3d', hairSh:'#783b31', coat:'#783b31', coatSh:'#3e2524', trim:'#d17a56', scarf:'#d17a56', scarfSh:'#783b31', pants:'#40333a', boots:'#231d25', eyes:'#1a1018', mouth:'#5a1f0e', glow:'#d48a67' },
  calma:   { skin:'#f4d4a8', skinSh:'#d4a878', hair:'#548a98', hairSh:'#315867', coat:'#315867', coatSh:'#1d3540', trim:'#78a6a5', scarf:'#78a6a5', scarfSh:'#315867', pants:'#273f4b', boots:'#182832', eyes:'#1a1018', mouth:'#1f4a6b', glow:'#94b9b4' },
  miedo:   { skin:'#e8d4b0', skinSh:'#c8a888', hair:'#806e9c', hairSh:'#504665', coat:'#504665', coatSh:'#302c42', trim:'#a093b6', scarf:'#a093b6', scarfSh:'#504665', pants:'#39354d', boots:'#211d32', eyes:'#1a1018', mouth:'#2f2447', glow:'#b5a6c6' },
  alegria: { skin:'#f4d4a8', skinSh:'#d4a878', hair:'#899f54', hairSh:'#58693b', coat:'#58693b', coatSh:'#39432f', trim:'#a8b96c', scarf:'#a8b96c', scarfSh:'#58693b', pants:'#3a4835', boots:'#242e25', eyes:'#1a1018', mouth:'#3d5224', glow:'#c0c782' },
};

// Colores de bufanda personalizada (definidos en 05_sprites.js; aquí solo
// se mantienen los que usa la bufanda dinámica del jugador)
// NOTA: SCARF_COLORS vive en 05_sprites.js junto al guardarropa.
