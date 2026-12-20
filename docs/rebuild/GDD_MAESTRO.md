# GDD MAESTRO — EMO-SHIFT TRAVEL

**Estudio / Autoría:** Grillo Studio · Jhon Didier Urbano Hernandez  
**Género:** Plataformas 2D de acción, exploración y aventura narrativa  
**Plataforma y formato:** HTML5 Canvas 2D (`960 × 540` lógico, tiles `28 × 28 px`, simulación fija `60 Hz`), publicado en **Vercel** y **itch.io**  
**Idioma principal:** Español latinoamericano  

---

## 1. Visión y premisa
**Premisa en una frase:** En coma tras ser atropellada, Nara despierta en **El Andén Cero** —un umbral entre la mente, la vida y la muerte mantenido por la música de una cinta que su hermano Tomás reproduce en sus auriculares— y debe recorrer sus emociones y recuerdos para decidir si regresa a la vida.

**Fantasía del jugador:** Dominar un cambio ágil entre cuatro emociones complementarias (**Ira**, **Calma**, **Miedo** y **Alegría**) para atravesar estaciones liminales, resolver puzles ambientales, enfrentar ecos y jefes justos, escuchar a otras almas perdidas y tomar decisiones que definen el cierre de la historia.

---

## 2. Pilares de diseño (verificables)
1. **Control preciso y legible (`60 Hz` fijo):** coyote time, jump buffer, salto variable, dash con recuperación controlada y colisiones por AABB consistentes a cualquier tasa de refresco.
2. **Cuatro emociones con identidad mecánica distinta:** ninguna emoción reemplaza a otra; cada una resuelve obstáculos, enemigos e interacciones únicas y se combina (ej. Ira calienta válvula → Calma asciende en vapor; Alegría rebota sobre Farolines y recarga dash aéreo).
3. **Narrativa integrada y sensible:** el canon oficial de Nara en coma y el vínculo de la cinta de Tomás atraviesa el prólogo, 30 recuerdos de nivel, 3 interludios de hospital, 4 almas con voz propia, decisiones en ruta y 3 finales elegibles sin romantizar el dolor ni la muerte.
4. **Estética pixel-art coherente sin placeholders:** renderizado `imageSmoothingEnabled = false`, sprites PNG reales de Nara, hermano, enemigos y jefes, guardarropa funcional en vivo, logo protagonista y UI de estación nocturna unificada.
5. **Fuente única y distribución reproducible:** la raíz (`index.html`, `js/`, `css/`, `assets/`) genera tanto `./build` (Vercel / GitHub Pages) como `dist/emo-shift-travel-itchio.zip` (itch.io HTML5) mediante scripts verificables.

---

## 3. Core Loop y bucles secundarios
- **Core loop (minuto a minuto):** Leer el entorno → alternar emoción (`1`–`4`) → saltar/esquivar/hacer dash → activar interacciones (barreras, agua, válvulas, plataformas ocultas, resortes) → recolectar fragmentos de memoria → alcanzar el farol/checkpoint → abrir la puerta del andén.
- **Bucle de exploración y narrativa:** Conversar con las 4 almas del Andén (`E`), leer 19 fragmentos de lore ambiental, descubrir desvíos alternos y 6 niveles secretos (`S1`–`S6`), y responder decisiones tras los actos (`L6`, `L9`, `L12`).
- **Bucle de progresión:** Invertir `★ Estrellas Corazón` en mejoras permanentes (`js/25_upgrades.js` / tienda `js/29_shop.js`) y personalización visual funcional (`js/23_customize.js`), registrar las 10 especies del Bestiario (`js/37_bestiary.js`) y consultar el Diario de Almas y Decisiones (`js/41_narrative_choices.js`).

---

## 4. Contenido verificado del producto
| Categoría | Cantidad implementada | Fuente en código |
|---|---|---|
| Niveles de campaña y rutas alternas | 24 (`L1`–`L24`) | `js/05_levels.js` |
| Niveles secretos | 6 (`S1`–`S6`) | `js/05_levels.js` |
| Emociones jugables | 4 (`ira`, `calma`, `miedo`, `alegria`) | `js/01_config.js`, `js/07_player.js` |
| Especies enemigas | 10 (8 clásicas + `centella` + `centinela`) | `js/05c_asset_sprites.js`, `js/36_enemy_sprites.js` |
| Jefes de campaña | 4 (`L3`, `L6`, `L9`, `L12`) | `js/10_boss.js`, `js/34_boss_intro_cinematics.js` |
| Almas / NPC interactivos | 4 voces en 11 paradas `'Q'` | `js/32_brother_npc.js`, `js/41_narrative_choices.js` |
| Interludios de hospital | 3 (`L3`, `L6`, `L9`) | `js/41_narrative_choices.js` |
| Decisiones narrativas y finales | 2 decisiones en ruta + 3 finales (`A`, `B`, `C`) | `js/41_narrative_choices.js`, `js/16_cinematics.js` |
| Fragmentos de Lore ambiental | 19 (100% sobre suelo verificable) | `js/38_lore_fragments.js` |
| Modos de juego | Campaña individual + Co-op local (P1/P2) | `js/07_player.js`, `js/26_multiplayer.js` |
