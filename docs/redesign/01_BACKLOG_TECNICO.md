# 01 — Backlog Técnico Priorizado

**Fecha:** 2026-12-19  
**Regla de la etapa:** Ninguno de estos elementos fue corregido todavía. Se documentan con evidencia y solución recomendada para planificar su resolución ordenada a partir de las etapas posteriores (o tras aprobación explícita si se desea un parche previo).

---

## Bloqueante (impide trabajar o publicar con fiabilidad)

| ID | Problema | Archivos afectados | Evidencia | Solución recomendada |
|---|---|---|---|---|
| **BLK-01** | **Desfase entre fuente de verdad (raíz) y publicación en GitHub Pages (`./build`)** | `.github/workflows/deploy-pages.yml`, `build/`, `index.html`, `css/styles.css`, `js/` (26 archivos) | GitHub Pages publica `./build` (`v13.29`, con bug de 2 enlaces SVG en el mapa), omitiendo 26 JS modificados y las mejoras de `index.html`/`styles.css` del commit `ff6ee5cd`. | Fijar la raíz como fuente de verdad única y generar `./build` de forma reproducible en CI (o vía script Node) antes de desplegar. |
| **BLK-02** | **Contradicción de canon narrativo entre código ejecutable y documentación vigente** | `js/16_cinematics.js` (`STORY_INTRO` L404–420 y `showFinalCinematic` L341–379) vs `MANUAL_COMPLETO_DEL_JUEGO.md` y `README.md` | El código ejecutable narra a **Nara en coma tras un accidente** mientras Tomás cuida de ella; el manual vigente y README establecen a **Tomás en el hospital** y Nara en la sala de espera. | Resolver y congelar el canon en el **Prompt 02** con confirmación explícita del autor antes de tocar textos o cinemáticas. |

---

## Crítico (pérdida de progreso o funciones rotas en runtime)

| ID | Problema | Archivos afectados | Evidencia | Solución recomendada |
|---|---|---|---|---|
| **CRT-01** | **Bestiario y Fragmentos de Lore no persisten al recargar** | `js/06_game_state.js`, `js/37_bestiary.js`, `js/38_lore_fragments.js` | Verificado en Chrome 159: `saveGame()` no serializa `Game.bestiaryData` ni `Game.loreFragmentsData`, ni `loadGameSave()` los restaura (`bestiaryPersisted: false`, `lorePersisted: false`). | Añadir `bestiaryData` y `loreFragmentsData` validados en `saveGame()` y `loadGameSave()` con fallback compatible (sin invalidar `SAVE_VERSION`). |
| **CRT-02** | **`checkEmotionUnlockOnLevelComplete()` nunca se dispara** | `js/07_player.js` (L1274–1292), `js/15_level_manager.js` (L388–396) | `before` y `after` llaman a `getMaxChapterReached()` consecutivamente después de añadir el nivel a `completedLevels`, por lo que `after > before` es siempre `false`. | Pasar el capítulo previo (`prevMaxChapter`) calculado antes de `completedLevels.push()` o evaluar los capítulos desbloqueados explícitamente. |
| **CRT-03** | **3 fragmentos de lore enterrados dentro de piedra sólida `#` y 15 flotando en aire** | `js/38_lore_fragments.js` (`LORE_FRAGMENT_CATALOG`), `js/05_levels.js` | Auditoría contra la cuadrícula real `120×18` (`TILE=28`): `L1_wall_01`, `L13_valve_01` y `L16_root_01` caen en `#`; 15 quedan en aire. Además el catálogo tiene 19 entradas (la doc indica 24). | Anclar fragmentos a coordenadas de tile válidas (o resolver soporte de suelo como hace `findGroundSupport()`) una vez estabilizada la geometría de niveles. |
| **CRT-04** | **`loadGameSave()` descarta todo el guardado si cambia `SAVE_VERSION`** | `js/06_game_state.js` (L178–186) | `if(!blob || blob.version !== SAVE_VERSION) blob = null;` provoca pérdida silenciosa del progreso ante cualquier bump de versión futuro. | Implementar migración incremental por número de versión (`v6 → v7 → ...`) preservando siempre el progreso existente. |
| **CRT-05** | **Logro `finales` imposible de desbloquear entre sesiones** | `js/06_game_state.js` (L317–328), `js/16_cinematics.js` (L336–338) | `Game.stats.endingsSeen` se escribe en `showFinalCinematic()`, se guarda dentro de `blob.stats`, pero `loadGameSave()` nunca lo lee al restaurar `Game.stats`. | Restaurar y validar `blob.stats.endingsSeen` (`A`/`B`/`C` booleanos) dentro de `loadGameSave()`. |

---

## Alto (inconsistencias de diseño, UX o mantenibilidad con impacto directo)

| ID | Problema | Archivos afectados | Evidencia | Solución recomendada |
|---|---|---|---|---|
| **ALT-01** | **Precios duplicados e inconsistentes entre Menú Mejoras y Tienda** | `js/06_game_state.js` (`UPGRADES` vs `SHOP_ITEMS`), `js/25_upgrades.js`, `js/29_shop.js` | En Mejoras `maxHp` cuesta `80/160/300 ★` y `dashRange` `50/100/200 ★`; en Tienda cuestan precio plano `120 ★` y `80 ★` en todos los niveles. | Unificar en una única función de cálculo de coste (`getUpgradeCost(key, level)`) compartida por ambas pantallas. |
| **ALT-02** | **`resetAllProgress()` deja estado residual** | `js/06_game_state.js` (L437–464) | Verificado en Chrome 159: tras resetear, `Game.keepsakesFound` y `Game.brotherTalked` conservan datos (también faltan `bossIntroSeen`, `bestiaryData`, `loreFragmentsData`, `stats.endingsSeen`). | Limpiar todos los campos de `Game` en una función central `createDefaultSaveState()`. |
| **ALT-03** | **Saltos de `world` en `L19–L24` degradan el mapa de campaña** | `js/05_levels.js`, `js/20_screens.js` | `L19(W4) → L20(W2) → L21(W3) → L22/L23(W4) → L24(W5) → L12(W4)` obliga al selector a cruzar varias zonas hacia arriba y abajo. | Abordar en **Prompt 05** (rediseño del mapa de campaña por arcos/capítulos sin romper la progresión real). |
| **ALT-04** | **Desbloqueo y anclaje de secretos duplicado e inconsistente** | `js/15_level_manager.js` (L282–298), `js/20_screens.js` (L168–197) | Reglas duplicadas en ambos módulos; `S2` aparece en `SECRET_ROUTE_STOPS.L19` pese a desbloquearse tras `L12`, y `S6` falta en `SECRET_ROUTE_STOPS`. | Centralizar reglas de secretos y anclajes en un único módulo/tabla en **Prompt 05**. |
| **ALT-05** | **Suites de QA del proyecto rotas en entornos sin Python y sin CI** | `package.json`, `dev/validate_levels_v9.py`, `dev/test_v9_full.py` | Sin Python instalado no corren los validadores de `dev/`; `npm run lint`/`build` solo comprueban `server.js`; `node_modules/` ausente impide arrancar `server.js`. | Añadir scripts Node nativos de verificación (`check:js`, `validate:levels`) y ejecutarlos en CI. |
| **ALT-06** | **Exposición de rutas internas en `server.js`** | `server.js` (L24–34) | `express.static(ROOT_DIR)` bloquea `/server`, `/package.json` y `/server.js`, pero deja accesibles vía HTTP `/docs/`, `/dev/`, `/build/`, `/.env.example` y `/EmoShiftTravel_v13.28.zip` (40 MB). | Restringir el servicio estático a la lista blanca de directorios públicos o servir desde el `build/` generado. |

---

## Medio (deuda técnica, colisiones y documentación desactualizada)

| ID | Problema | Archivos afectados | Evidencia | Solución recomendada |
|---|---|---|---|---|
| **MED-01** | **Declaración global duplicada de `drawNara()`** | `js/05c2_sprite_engine.js`, `js/05c3_nara_png.js` | Ambos archivos declaran `function drawNara(...)` a nivel global; el segundo sobrescribe silenciosamente al primero. | Renombrar la versión RLE a `drawNaraRLE()` y delegar explícitamente desde `drawNara()`. |
| **MED-02** | **Versionado inconsistente en 10 archivos** | `package.json`, `index.html`, `README.md`, `MANUAL_COMPLETO_DEL_JUEGO.md`, `CHANGELOG.md`, `PART2_COMPLETE.md` | Conviven `v13.26`, `v13.27`, `v13.28`, `v13.29` y `v13.30` en el mismo commit. | Unificar la versión visible y el registro de cambios una vez aprobada la fuente de verdad. |
| **MED-03** | **Teclas fijas no reasignables en `18_input.js`** | `js/18_input.js` (L181–200) | `Tab`/`I` (inventario), `P` (poción) y `E` (diálogo/lore/QTE) ignoran el módulo `Controls` y no se pueden remappear. | Evaluar e integrar en la especificación de input de **Prompts 03–04**. |
| **MED-04** | **Metadatos `keepsakeName` incompletos y clasificación `isRoute` parcial** | `js/05_levels.js` | Faltan `keepsakeName`/`keepsakeText` en 9 niveles (`L17–L21`, `S3–S6`); `L15`, `L16`, `L19–L21`, `L24` no llevan `isRoute: true` pese a ser ramas. | Completar/estandarizar etiquetas de tipo de nodo en **Prompts 02 y 05**. |
| **MED-05** | **Módulos sobredimensionados y con responsabilidades mezcladas** | `js/14_render.js` (2237 L), `js/07_player.js` (1320 L), `js/05_levels.js` (1288 L), `js/16_cinematics.js` (1038 L) | Alto acoplamiento en torno a `Game` (31 consumidores) y mezclas de lógica, UI DOM y render. | Mantener la arquitectura modular sin bundler, pero desacoplar progresivamente funciones auxiliares al intervenir cada subsistema en **Prompts 04–05**. |
| **MED-06** | **Relay WebSocket duplicado en `server.js` y `server/relay.js`** | `server.js`, `server/relay.js`, `server/package.json` | Código de salas casi idéntico en dos archivos con puertos distintos (`3000` vs `8787`). | Consolidar cuando se retome el modo online (fuera de alcance en Prompts 01–05). |
| **MED-07** | **Regex restrictiva para `keepsakesFound`** | `js/06_game_state.js` (L213) | `/^L\d+:[0-9]+:[0-9]+$/` rechaza claves de niveles secretos (`S1`–`S6`) si llegaran a tener reliquias `R`. | Ampliar a `/^[LS]\d+:[0-9]+:[0-9]+$/` al tocar persistencia. |

---

## Bajo (limpieza y saneamiento no urgente)

| ID | Problema | Archivos afectados | Evidencia | Solución recomendada |
|---|---|---|---|---|
| **BAJ-01** | **Scripts JS obsoletos o no cargados en `js/`** | `js/05_sprites_data.js`, `js/05b_assets_data.js`, `js/presskit.js` | Ningún HTML del juego los carga (52 KB combinados). | Archivar o eliminar solo tras aprobación explícita. |
| **BAJ-02** | **Assets duplicados o de trabajo incluidos en `assets/` y `build/assets/`** | `assets/music/` (2 MP3 sin uso), `assets/bosses/source_archives/` (3 ZIPs), `assets/screenshots/` (21 PNG) | `02_audio.js` solo usa `assets/musica/`; los archivos fuente/capturas inflan el paquete publicado. | Excluir del build de publicación sin borrar el material fuente hasta confirmar con el autor. |
| **BAJ-03** | **Archivo temporal residual en raíz** | `test_write.txt` (9 B) | Resto de prueba de escritura (`2026-12-06 09:47`). | Eliminar en la fase de saneamiento autorizada. |
| **BAJ-04** | **Numeración de archivos desordenada en `js/`** | `37_online_multiplayer.js` / `37_bestiary.js`, `38_boss_animations.js` / `38_lore_fragments.js`, `28_boot.js` cargado al final | Prefijos repetidos y orden de carga distinto al orden alfabético. | Documentado en `01_MAPA_DE_ARQUITECTURA.md`; no renombrar masivamente sin necesidad real para no enturbiar diffs. |
| **BAJ-05** | **Encabezados `immutable` en `vercel.json` sin cache-busting** | `vercel.json` (L6–24) | `max-age=31536000, immutable` en `/js/(.*)` y `/css/(.*)` sin query string ni hashes puede dejar código viejo en caché del navegador tras actualizar. | Cambiar a `must-revalidate` o añadir `?v=` en producción cuando se prepare despliegue. |
