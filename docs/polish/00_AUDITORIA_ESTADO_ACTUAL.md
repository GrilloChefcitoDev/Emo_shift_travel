# 00 — AUDITORÍA DEL ESTADO ACTUAL (PRE-PULIDO)

**Fecha:** 2026-12-20  
**Respaldo previo creado:** `C:\Users\jeiro\.gemini\antigravity\brain\3ecd71fa-1ac4-4d61-85f5-10c2ff89d2b2\scratch\backup_pre_polish_v3\` (`61` archivos, fuera de carpetas de publicación).  
**Fuente única de verdad confirmada:** raíz del repositorio (`index.html`, `css/`, `js/`, `assets/`, `scripts/`).  
**Build de producción:** `./build` (`npm run build:web`) y `dist/emo-shift-travel-itchio.zip` (`npm run package:itch`).

---

## Clasificación del estado real auditado

| Sistema / Apartado | Evidencia verificada en código | Clasificación | Diagnóstico concreto |
|---|---|---|---|
| **Motor base, físicas `60 Hz`, 4 emociones** | `js/07_player.js`, `js/08_tiles.js`, `js/19_game_loop.js` | **Correcto y conservar** | 27/27 checks en verde; salto, dash, emociones y colisiones estables. |
| **Grafo de campaña (30 niveles) y guardado v10** | `js/05_levels.js`, `js/06_game_state.js`, `js/15_level_manager.js` | **Correcto y conservar** | 30/30 mapas transitables; migración v1..v10 sin pérdida. Se ampliará a v11 de forma retrocompatible. |
| **Marcadores triangulares / geométricos en mapa y niveles** | `js/38_lore_fragments.js:600-622` (diamantes geométricos), `js/20_screens.js:1081` (`<polygon>` triángulos SVG y glifos `◆◇◈`) | **Necesita rehacerse** | Se ven como figuras geométricas genéricas en lugar de notas/papeles integrados al mundo. |
| **Sprites y animaciones de Nara** | `js/05c3_nara_png.js` (`idle` estático de 1 frame; `crouch`/`hurt`/`fall`/`dash` reciclan frames) | **Necesita rehacerse** | Carece de animaciones diferenciadas reales (respiración, frenado, aterrizaje, hablar, dash propio) y el recolorado RGB es limitado. |
| **Sistema modular de personalización** | `js/23_customize.js`, `js/05c3_nara_png.js` | **Necesita pulido** | Funcional, pero las prendas solo tiñen el mismo abrigo y los accesorios no siguen anclajes por frame/estado. |
| **Sprites y animaciones de los 4 Bosses** | `js/38_boss_animations.js`, `js/35_boss_sprites.js` | **Necesita rehacerse** | Mezcla estilos incompatibles: 3 bosses cargan GIFs externos con `idle` estático y sin `hurt`/`defeat`; `Espejo Roto` usa dibujo procedural de otro estilo. |
| **Canon de la Proyección de Tomás** | `js/16_cinematics.js`, `js/32_brother_npc.js`, `js/30_memory_cinematics.js` | **Necesita pulido / reescritura** | Actualmente llamado "Eco de Tomás que viaja con la cinta"; debe reforzarse como **proyección mental/subconsciente nacida de la memoria afectiva de Nara**, con lagunas humanas y contraste claro con el Tomás real del hospital. |
| **Cinemáticas y puesta en escena** | `js/16_cinematics.js`, `js/30_memory_cinematics.js`, `js/34_boss_intro_cinematics.js` | **Necesita rehacerse** | Retratos simples, sin registro persistente de escenas vistas, sin advertencia de contenido sensible ni opción de suavizar escenas intensas. |
| **Identidad artística unificada** | `css/styles.css`, `index.html`, `js/29_shop.js`, `js/33_inventory.js` | **Necesita pulido** | Coexisten estilos distintos entre menú, inventario (iconos Unicode `⚗◊♡`), mapa y sprites. |
| **Zonas sociales, refugios y habitantes NPC** | `js/32_brother_npc.js` (11 paradas con 1 solo sprite base tintado) | **Necesita rehacerse / expandirse** | Faltan refugios vivos con múltiples habitantes únicos, bancas de descanso, criaturas ambientales e historias secundarias humanas. |
| **Tiendas, inventario y cosméticos** | `js/29_shop.js`, `js/33_inventory.js`, `js/23_customize.js` | **Necesita pulido** | Inventario usa símbolos Unicode en vez de iconos pixel-art unificados; cosméticos requieren mejor integración visual sobre Nara. |
| **Despliegue Vercel e itch.io** | `vercel.json`, `scripts/sync-build.mjs`, `scripts/package-itch.mjs` | **Correcto y conservar** | Reproducible y validado; se regenerará al finalizar la Fase 7. |
