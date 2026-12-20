# BUG TRACKER — EMO-SHIFT TRAVEL

## 1. Defectos corregidos en la reconstrucción integral
| ID | Severidad | Descripción | Archivo(s) afectado(s) | Estado |
|---|---|---|---|---|
| `BUG-01` | Bloqueante | Vercel fallaba con `No Output Directory named "public"` | `vercel.json`, `package.json` | **Corregido y verificado** |
| `BUG-02` | Crítico | `PERSONALIZAR` mostraba un aviso muerto de `"PRÓXIMAMENTE"` | `js/23_customize.js`, `js/05c3_nara_png.js`, `css/styles.css` | **Corregido** |
| `BUG-03` | Crítico | Declaración duplicada de `showFinalCinematic` y canon narrativo contradictorio entre archivos | `js/16_cinematics.js`, `js/05_levels.js`, `js/30_memory_cinematics.js`, `js/32_brother_npc.js`, `js/34_boss_intro_cinematics.js` | **Corregido** |
| `BUG-04` | Alto | Logo diminuto y duplicado con branding Clarity en menú y cinemáticas | `index.html`, `css/styles.css` | **Corregido** |
| `BUG-05` | Alto | Cartel tutorial `BIENVENIDA AL ANDÉN` gigante y farol con cuadro opaco `96×96` en `L1` | `js/09_world_art.js` | **Corregido** |
| `BUG-06` | Alto | Pilares `#` encerraban al NPC en `L1` y otros mapas con `'Q'` | `js/05_levels.js` (`applyP08LevelPolish`) | **Corregido** |
| `BUG-07` | Alto | Enemigos oscuros (`ratico`) difíciles de leer sobre edificios oscuros | `js/14_render.js` | **Corregido** |
| `BUG-08` | Alto | Bestiario no respondía a `Escape`/`ArrowDown` (`kLegacy` vs `code`) y no restauraba `#mainMenu` al cerrarse | `js/18_input.js`, `js/37_bestiary.js` | **Corregido** |
| `BUG-09` | Medio | `ESC` en `optionsScreen` buscaba `btnBackFromOpts` en lugar de `btnBackFromOptions` | `js/18_input.js` | **Corregido** |
| `BUG-10` | Medio | `fragRatio === 1.0` nunca se alcanzaba en `32_brother_npc.js` por ir después de `>= 0.67` | `js/32_brother_npc.js` | **Corregido** |
| `BUG-11` | Medio | Comentarios aleatorios de NPC secuestraban `Game.state = 'dialogue'` sin interacción | `js/32_brother_npc.js` | **Corregido** |
| `BUG-12` | Bajo | `404.html` y `site.webmanifest` apuntaban a `assets/logos/logo.svg` inexistente | `404.html`, `site.webmanifest` | **Corregido** |

---

## 2. Problemas abiertos / limitaciones conocidas (registro honesto)
| ID | Severidad | Descripción | Plan / recomendación |
|---|---|---|---|
| `LIM-01` | Medio | El modo multijugador en línea (`js/37_online_multiplayer.js`) permanece como base experimental que requiere relay WebSocket externo (no ampliado por alcance) | Mantener claramente etiquetado como experimental; el co-op local es el modo cooperativo soportado |
| `LIM-02` | Medio | Don Aurelio, Lira y El Maquinista reutilizan la silueta base de `assets/char/brother/` con diferenciación por aura, prenda de color e insignia pixel-art en lugar de 3 spritesheets externos independientes | Producir 3 spritesheets dedicados si el autor incorpora arte nuevo en una expansión futura |
| `LIM-03` | Bajo | `centella` y `centinela` se dibujan con renderizadores pixel-art nativos en Canvas (`js/14_render.js`) en lugar de PNGs en `assets/enemies/` | Consistente en estilo pixel-art; opcionalmente exportable a PNG más adelante |
| `LIM-04` | Bajo | Los controles táctiles móviles no tienen gamepad virtual dedicado en pantalla completa (solo navegación de UI/menús) | Añadir botones táctiles overlay si se prioriza juego móvil dedicado |
