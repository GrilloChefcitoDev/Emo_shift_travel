# 00–05 — Auditoría, Textos, Farolas, Criaturas, Personalización y Sistemas Restantes

## 1. Limpieza de textos de niveles (`js/09_world_art.js`)
- Se redujeron los paneles `GUIDES` de **19 paneles repetitivos** (con tokens internos de mapa como `(BB)`, `(J)`, `(V)`, `(H)`, `(^)`, `(O)`, `(G)`, `(Y)`, `(W)`) a **9 consejos esenciales** de primera aparición (`L1`, `L2`, `L4`, `L6`, `L7`, `L10`, `L13`), redactados en español natural de máximo 2 líneas.
- Se retiraron paneles redundantes/de relleno en `L1 (tx:60, tx:109)`, `L2 (tx:42)`, `L8`, `L14`, `L15`, `L17`, `L18`, `S1` y `S3`.
- Se reemplazó el cartel amarillo `"!"` por un discreto rombo cálido que desaparece una vez leído el consejo.

## 2. Farolas como guía ambiental (`js/09_world_art.js`)
- Se conservó `LANTERN_MAP` como lenguaje visual propio del Andén Cero (apoyado firme en el suelo, sin flotación).
- `initGuides()` coloca farolas ambientales silenciosas (sin texto ni rombo) exclusivamente en niveles de campaña (`L1..L24`), dejando `S1..S6` en penumbra misteriosa:
  - `route`: farola ámbar cálida de continuidad de ruta (máx. 2 hitos por nivel largo, mínimo 16 tiles de separación).
  - `checkpoint` / `exit`: farola cálida estable señalando puntos de control y llegada a la puerta `D` sin texto.
  - `branch`: farola fría tenue (paleta `LANTERN_BRANCH_COLORS`) invitando a explorar desvíos elevados opcionales (`R`).
- Respeta `Game.settings.reduceFx` y realiza culling por cámara (`sx < -48 || sx > VIEW_W + 48`) sin impacto en FPS.

## 3. Pulido moderado de criaturas menores (`tools/polish_minor_creatures.mjs`, `js/36_enemy_sprites.js`, `js/14_render.js`)
- **Terrestres PNG (`assets/enemies/ground_v13/` — 28 frames):** respaldo previo en `scratch/backup_pre_refinement_v13/ground_v13/`; limpieza de alfa binaria, contorno `#141824` añadido a `ratico` (rata del andén), y luz de borde superior-izquierda sutil en `farolin` (lobo musgoso), `gotita` (lobo oscuro), `brasita` y `ferrus`, conservando 100 % siluetas, tamaños, hitboxes y estadísticas.
- **Voladoras y élite (`js/36_enemy_sprites.js`, `js/14_render.js`):** `ENEMY_PX_SPRITES.tryDraw()` migrado a reloj determinista `AnimationSystem.simNowMs()` (pausa limpia); `centella` y `centinela` pulidos de rectángulos simples a sprites pixel-art con contorno `#141824` y sombreado por planos.

## 4. Personalización completa (sin tocar la mochila)
- Generados **15 iconos pixel-art `32×32`** (`tools/build_wardrobe_icons.mjs`) para los 8 atuendos (`standard`, `longcoat`, `shortjacket`, `vest`, `hoodie`, `berry`, `station`, `starnight`) y 7 bufandas (`default`, `red`, `blue`, `green`, `gold`, `purple`, `winter`), registrados en `NARA_V2_ASSETS.ICON_IDS` (`js/43_nara_rework.js`).
- Protegido el botón de compra en `js/23_customize.js` con bloqueo `_buyBusy` anti-doble clic; `backpack` y categoría `back` no fueron modificados en esta fase.

## 5. Auditoría de apartados restantes
| Apartado | Estado | Prioridad | Notas |
|---|---|---|---|
| Menú principal, mapa de campaña, créditos | Funcional y verificado | — | Sin tarjeta Silkscreen en créditos; licencia OFL 1.1 intacta en `assets/fonts/OFL-Silkscreen.txt`. |
| Guardado / carga / persistencia | Funcional y verificado | — | `saveGame()` / `loadGameSave()` conservan compras, estrellas y equipo. |
| Agua + Calma / animaciones Nara | Funcional y verificado | — | Sin regresiones; estado `float` aislado. |
| Cooperativo local (2 jugadores humanos) | Implementado | Medio | Requiere validación manual con dos personas en teclado. |
| Audio / balance subjetivo en vivo | Implementado | Bajo | Requiere prueba manual humana en navegador. |
