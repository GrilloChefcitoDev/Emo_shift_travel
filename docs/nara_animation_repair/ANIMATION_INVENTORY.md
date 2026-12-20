# Inventario de Animaciones de Nara (v3.1)

**Fuente de verdad:** raíz del repositorio (`assets/char/nara_v2/nara_master_sheet.png`, `js/43a_nara_atlas.js`, `js/43_nara_rework.js`).  
**Dimensiones de spritesheet:** `576 × 256 px` (`9 × 4 = 36` celdas de `64 × 64 px`).  
**Pivote / origen raíz único:** `(32, 58)` en celda `64 × 64`, `drawScale = 0.85` (`~39 px` de pie sobre hitbox `18 × 26` / `18 × 16`).  
**Capa de renderizado:** Capa base de entidad (`NaraRework.draw`, entre `behind_body` y `hitFlash` / `in_hand` / `over_head`).

| Grupo | Estado | ID Código | Frames (celda col,fila) | Cant. | FPS / Duración | Loop | Sistema activador | Estados que la interrumpen |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| Reposo | Idle | `idle` | `idle_0..3` `(0..3, 0)` | 8 seq / 4 únicos | 4.5 fps (222 ms) | Sí | `07_player.js` / cinemáticas | Todos |
| Locomoción | Caminar | `walk` | `walk_0..5` `(0..5, 3)` | 6 | 9.5 fps (escalado por `vx`) | Sí | `07_player.js` (`0.35 < \|vx\| ≤ 2.2` o agua Calma) | `run`, `brake`, `turn`, `jump`, `dash`, `hurt`, `crouch` |
| Locomoción | Correr | `run` | `run_0..3` `(4..7, 0)`, `run_4..5` `(6..7, 3)` | 6 | 13 fps (escalado por `vx`) | Sí | `07_player.js` (`\|vx\| > 2.2`) | `brake`, `turn`, `jump`, `dash`, `hurt`, `crouch` |
| Locomoción | Frenar | `brake` | `brake` `(5, 1)` | 1 | 10 fps | No | `07_player.js` (inversión rápida en suelo) | `jump`, `dash`, `hurt`, `idle` |
| Locomoción | Girar | `turn` | `turn` `(6, 1)` | 1 | 10 fps (`turnTimer = 5` ticks) | No | `07_player.js` (cambio de orientación en suelo) | `jump`, `dash`, `hurt`, `run` |
| Aire | Salto | `jump` | `jump_start` `(8, 0)`, `ascend` `(0, 1)` | 2 | 12 fps | No | `07_player.js` (`vy < -2.2`) | `djump`, `dash`, `hurt`, `wall`, `land` |
| Aire | Ascenso / Ápice | `ascend` | `ascend` `(0, 1)` | 1 | 8 fps | Sí | `07_player.js` (`-2.2 ≤ vy ≤ 1.2`) | `fall`, `dash`, `hurt`, `land` |
| Aire | Doble salto | `djump` | `ascend` `(0, 1)`, `fall` `(1, 1)` | 2 | 10 fps | No | `07_player.js` (Alegría) | `dash`, `hurt`, `land` |
| Aire | Caída | `fall` | `fall` `(1, 1)` | 1 | 8 fps | Sí | `07_player.js` (`vy > 1.2`) | `land`, `wall`, `dash`, `hurt`, `float`, `swim` |
| Aire | Aterrizaje | `land` | `land` `(2, 1)` | 1 | 10 fps | No | `07_player.js` (`squash > 0.14`) | `jump`, `dash`, `hurt`, `run` |
| Aire | Pared | `wall` | `wall` `(7, 1)` | 1 | 6 fps | Sí | `07_player.js` (`wallSliding`) | `jump`, `dash`, `hurt`, `land` |
| Especial | Dash | `dash` | `dash_0` `(3, 1)`, `dash_1` `(4, 1)`, `dash_2` `(8, 3)` | 4 seq / 3 únicos | 16 fps (`dashElapsed`) | No | `07_player.js` (Ira + Shift) | `hurt`, fin de `dashTimer` |
| Agua | Flotar (Calma) | `float` | Mapea a `idle` + ondas pixel-art | 4 | 4.5 fps | Sí | `07_player.js` (`waterFloating && \|vx\| ≤ 0.55`) | `walk`, `jump`, `dash`, `hurt` |
| Agua | Nadar / Sumergida | `swim` | Mapea a `fall` | 1 | 8 fps | Sí | `07_player.js` (`inWater && !grounded`) | `float`, `jump`, `dash`, `hurt` |
| Postura | Agacharse | `crouch` | `crouch_0` `(8, 1)`, `crouch_1` `(0, 2)` | 2 | 5 fps (`crouchFrame`) | Sí | `07_player.js` (`crouching`) | `jump`, `dash`, `hurt` |
| Reacción | Daño | `hurt` | `hurt` `(1, 2)` | 1 | 8 fps (`hurtTimer`) | No | `07_player.js` (`hurtTimer > 0`) | Fin de `hurtTimer` |
| Reacción | Recuperar | `recover` | `recover` `(2, 2)`, `idle_0` `(0, 0)` | 2 | 6 fps | No | Recuperación narrativa / estado | `idle`, movimiento |
| Interacción | Interactuar | `interact` | `interact` `(3, 2)`, `idle_1` `(1, 0)` | 2 | 4 fps | Sí | `07_player.js` / prólogo / recuerdos | Movimiento, `hurt` |
| Narrativa | Hablar | `talk` | `talk_0` `(4, 2)`, `talk_1` `(5, 2)`, `idle_1` `(1, 0)` | 4 seq / 3 únicos | 6 fps | Sí | `16_cinematics.js`, `32_brother_npc.js`, `34_boss_intro_cinematics.js` | Cierre de diálogo/escena |
| Narrativa | Mirar arriba | `lookup` | `lookup` `(6, 2)` | 1 | 4 fps | Sí | `07_player.js`, `16_cinematics.js`, `30_memory_cinematics.js`, `46_cinematic_director.js` | Movimiento / cierre escena |
| Narrativa | Victoria | `victory` | `victory_0` `(7, 2)`, `victory_1` `(8, 2)` | 2 | 5 fps | Sí | `15_level_manager.js` (`exitAnim`), `16_cinematics.js` | Fin de transición |
