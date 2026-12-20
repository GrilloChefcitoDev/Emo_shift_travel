# EMO-SHIFT TRAVEL — Rediseño Integral de la Interfaz Global y Accesibilidad (Prompt 11)

**Etapa:** Prompt 11 — Cohesión de los 18 overlays, navegación universal por teclado y accesibilidad  
**Fecha:** 2026-12-19

---

## 1. Cambios implementados

1. **Navegación `ESC` universal en todos los overlays ([js/18_input.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/18_input.js)):**
   - Añadido cierre/retroceso uniforme con `Escape` para `#difficultySelect`, `#customizeScreen`, `#multiplayerScreen`, `#achievementsScreen`, `#upgradesScreen`, `#optionsScreen`, `#controlsScreen`, `#creditsScreen` y `#victoryScreen`, sumándose a `#levelSelect`, `#routeChoice`, `#pauseScreen`, `#shopScreen`, `#inventoryScreen`, `#storyIntro`, `#cinematic`, `#memoryCinematic`, `#bossIntro`, `#dialogue` y `#bestiary`.
   - Respeta siempre `pendingRemap` primero para que `ESC` durante reasignación cancele solo el remapeo y no cierre la pantalla.
2. **Guía de controles viva en pausa ([js/20_screens.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/20_screens.js)):**
   - `renderPauseControls()` muestra ahora dinámicamente las teclas asignadas por el jugador para `Agacharse`, `Inventario` y `Poción` además del resto de acciones.
3. **Unificación visual, contraste y accesibilidad ([css/styles.css](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/css/styles.css)):**
   - Todos los overlays secundarios comparten la paleta nocturna de estación (`#0a1014` / `#172229` / bordes latón `var(--border)` y acento `var(--gold)`).
   - Anillo de foco visible (`outline: 2px solid var(--gold)`) garantizado en botones, selectores, inputs y tarjetas enfocables.
   - Objetivos táctiles `≥ 44 px` en botones de menú y adaptación responsive adicional para teléfonos estrechos (`≤ 480 px` / `360 × 640`), con pestañas del mapa desplazables horizontalmente sin desborde.
   - Regla `@media (prefers-reduced-motion: reduce)` ampliada a nodos del mapa, rutas SVG, tarjetas de bifurcación y botones.
