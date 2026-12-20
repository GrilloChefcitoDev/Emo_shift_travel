# EMO-SHIFT TRAVEL — Regresiones Corregidas, Riesgos y Limitaciones (Prompt 04)

**Etapa:** Prompt 04 — Implementación del nuevo gameplay y estabilización del control  
**Fecha:** 2026-12-19

---

## 1. Errores históricos y de regresión corregidos en Prompt 04

| ID | Severidad | Problema detectado | Corrección aplicada | Verificación |
|---|---|---|---|---|
| **CRT-01** | Crítica | Enemigos y válvulas se actualizaban dentro de `updatePlayer()`, duplicando su velocidad a `2×` en cooperativo local. | Extraídos a `updateWorldValves()` y `updateEnemies()` en `07_player.js`, llamados una sola vez por tick desde `fixedUpdate()` (`19_game_loop.js`). | `TST-12` (`dSingle = dCoop = 1.8750`) |
| **CRT-02** | Crítica | `checkEmotionUnlockOnLevelComplete()` se ejecutaba después de añadir el nivel a `completedLevels`, impidiendo que el aviso de nueva emoción se disparara, y `getMaxChapterReached()` no reflejaba el desbloqueo inmediato. | `15_level_manager.js` captura `prevMaxChapter` antes del `push()`; `getMaxChapterReached()` contempla capítulos no secretos desbloqueados. | `TST-12` (`toast=NUEVA EMOCIÓN`, `calmaUnlocked=true`) |
| **CRT-03** | Crítica | `slowFall` tenía el signo invertido en `07_player.js`: subir la mejora hacía caer más rápido en lugar de más lento. | Invertida la fórmula a `Math.max(0.95, CFG.SLOW_FALL_CALMA - sfLvl * 0.22)`. | `TST-06` (`vySlow0=1.70 → vySlow3=1.04`) |
| **CRT-04** | Crítica | `Bestiary`, `LoreFragments` y `stats.endingsSeen` no se serializaban en `saveGame()` / `loadGameSave()`, perdiéndose al recargar. | Añadidos a `saveGame()`, `loadGameSave()` (con migración segura para guardados previos) y `resetAllProgress()`. | `TST-11` (`persisted=true`, `reset=true`) |
| **CRT-05** | Crítica | `build/` estaba congelado en una versión antigua (`v13.29`) divergente de la raíz y rompía el despliegue de GitHub Pages. | Creado `scripts/sync-build.mjs`, scripts `check:js` / `build:web` en `package.json`, y paso de compilación en `.github/workflows/deploy-pages.yml`. | `build/index.html` 14/14 PASS |
| **ALT-01** | Alta | `applyDamageKnockback()` comparaba `p.facing === 'left'` mientras el jugador usa `±1`, empujando siempre hacia el mismo lado. | Corregido a `p.facing < 0 || p.facing === 'left'` y propagado `fromX` real desde `updateEnemies()` y `10_boss.js`. | `TST-10` (`pushL=true`, `pushR=true`) |
| **ALT-02** | Alta | `upgrades.doubleJump` modificaba el salto normal (`CFG.JUMP_VEL`) además del doble salto, descalibrando plataformas. | Aislado exclusivamente al doble salto de Alegría (`DOUBLE_JUMP_VEL`). | `TST-01` (`fullH=101 === fullHUpg=101`) |
| **ALT-03** | Alta | El sensor de suelo tras `moveY` no pasaba `p.fearReleaseTimer`, provocando parpadeo de `grounded` durante el fade de 400 ms sobre `H`. | Propagado `p.fearReleaseTimer` a `isSolidAt()`. | `TST-07` (`fearStable=true`) |
| **ALT-04** | Alta | Diferencia de precios de mejoras entre menú (`25_upgrades.js`) y tienda (`29_shop.js`). | Centralizado en `getUpgradeCost(id, lvl)`. | `TST-11` (`shopCost=100`) |
| **ALT-05** | Alta | Regex de `keepsakesFound` rechazaba IDs con dígitos mayores o formatos de `L22..L24` / `S6`. | Actualizada a `/^[LS]\d+:[0-9]+:[0-9]+$/`. | `06_game_state.js` + `TST-11` |
| **MED-01** | Media | `coyote` se decrementaba antes de comprobar el salto (dando 5 ticks reales en lugar de 6) y `dashTimer` llegaba a `0` antes de `updateEnemies()`. | Decremento movido tras evaluación de salto; añadido `_dashingThisTick` + colisión AABB asimétrica en `updateEnemies()`. | `TST-02`, `TST-05` |
| **MED-02** | Media | `Game.score` en `10_boss.js` podía producir `NaN` y el hit-stop podía exceder `80 ms`. | Eliminada mutación obsoleta de `Game.score` y acotado `triggerHitStop()` a máximo 4 ticks (`67 ms`). | `10_boss.js`, `40_game_feel.js` |

---

## 2. Riesgos residuales a vigilar

1. **Equilibrio fino en los 30 mapas tras limitar a 1 dash aéreo (`GP-02`):** el validador BFS confirma `30/30` mapas alcanzables (`errors=0`), pero el BFS modela conectividad de tiles, no ejecución real de secuencias rápidas. En la fase de rediseño de niveles habrá que playtestear manualmente `L11` (Cumbre Tormentosa), `L14` (Vía del Cielo) y `S2/S6` (secretos exigentes) para confirmar que ningún tramo asumía doble dash aéreo consecutivo.
2. **Coordenadas de fragmentos de lore heredadas (`38_lore_fragments.js`):** la auditoría mantiene detectados 3 fragmentos cuyas coordenadas actuales caen sobre tile `#` (`L1_wall_01`, `L13_valve_01`, `L16_root_01`) y 15 flotando. No se movieron en Prompt 04 para respetar la prohibición de alterar geometrías/ubicación de objetos de los mapas antes de la fase de level design.
3. **Diferencia histórica de guion en `js/16_cinematics.js`:** sigue pendiente la actualización de textos narrativos antiguos ("Nara en coma") hacia el canon confirmado ("Tomás hospitalizado, Nara espera noticias"). Está fuera del alcance de Prompt 04 y programada para la fase narrativa posterior.
4. **Control de cambios sin `git` local:** al no estar instalado `git.exe` en el equipo, el respaldo de seguridad se guarda fuera del repositorio en `scratch/backup_pre_p04/`. Si se instala `git` más adelante, conviene crear un commit limpio por etapa (`Prompt 04` y luego `Prompt 05`).

---

## 3. Limitaciones y elementos explícitamente pospuestos

- **Mapa de campaña / selector de niveles (`js/20_screens.js`):** no modificado en Prompt 04; corresponde íntegramente al **Prompt 05**.
- **Geometría física de los 30 niveles (`js/05_levels.js`):** intacta (solo se actualizó una cadena de texto en el cartel tutorial de `L2` para reflejar `CALMA`).
- **Arte final, sprites de Nara/Tomás/NPC/enemigos/jefes y rediseño visual de UI/VFX/Audio:** fuera de alcance de Prompt 04.
- **Multijugador online experimental (`js/37_online_multiplayer.js`, `server.js`):** sin cambios, conforme a las restricciones del paquete.
- **Módulos heredados no cargados por `index.html` (`05_sprites_data.js`, `05b_assets_data.js`, `presskit.js`):** conservados sin borrar hasta autorización explícita de limpieza final.
