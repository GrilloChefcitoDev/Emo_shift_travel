# ESTADO DEL PROYECTO — EMO-SHIFT TRAVEL (RECONSTRUCCIÓN INTEGRAL)

**Última actualización:** 2026-12-20  
**Respaldo previo a reconstrucción:** `C:\Users\jeiro\.gemini\antigravity\brain\3ecd71fa-1ac4-4d61-85f5-10c2ff89d2b2\scratch\backup_pre_rebuild_v2\` (60 archivos, intacto fuera de publicación)

## Estado por Fase (Fases 0–12)
| Fase | Alcance | Estado | Evidencia clave |
|---|---|---|---|
| **Fase 0** | Auditoría, fuente única y respaldo | **Completada** | `docs/rebuild/DECISIONES_DE_RECONSTRUCCION.md`, respaldo en `scratch/` |
| **Fase 1** | GDD Maestro y Canon Sección 1 | **Completada** | `GDD_MAESTRO.md`, `BIBLIA_NARRATIVA.md`, `GUION_COMPLETO.md` |
| **Fase 2** | Pixel art, faroles, nichos NPC y Personalizar real | **Completada** | `js/05c3_nara_png.js`, `js/23_customize.js`, `js/09_world_art.js`, `js/05_levels.js` |
| **Fase 3** | Arquitectura, guardado `v10` y carga estable | **Completada** | `js/06_game_state.js`, `ARQUITECTURA_TECNICA.md` |
| **Fase 4** | Movimiento `60 Hz` y 4 emociones complementarias | **Completada** | `js/07_player.js`, `js/08_tiles.js`, `MECANICAS_DE_EMOCIONES.md` |
| **Fase 5** | Mapa de campaña topológico + 30 niveles | **Completada** | `js/20_screens.js`, `js/15_level_manager.js`, `LEVEL_DESIGN.md`, `GRAFO_DE_PROGRESION.md` |
| **Fase 6** | 10 especies enemigas (`centella`, `centinela`), IA y 4 jefes | **Completada** | `js/05c_asset_sprites.js`, `js/36_enemy_sprites.js`, `js/07_player.js`, `js/14_render.js` |
| **Fase 7** | Narrativa canon Sección 1, 4 almas, interludios y 3 finales | **Completada** | `js/41_narrative_choices.js`, `js/16_cinematics.js`, `js/30_memory_cinematics.js`, `js/32_brother_npc.js`, `js/34_boss_intro_cinematics.js` |
| **Fase 8** | Menú animado, Diario, Bestiario, Velocidad texto y CSS | **Completada** | `index.html`, `css/styles.css`, `js/20_screens.js`, `js/21_options.js`, `js/27_ui_wireup.js`, `js/37_bestiary.js` |
| **Fase 9** | Persistencia `SAVE_VERSION = 10` y migración `v1..v9` | **Completada** | `js/06_game_state.js` |
| **Fase 10** | Audio con limitador, crossfade y volúmenes independientes | **Completada** | `js/02_audio.js` |
| **Fase 11** | Integración y suite QA 27 checks + capturas visuales | **Completada (27/27 PASS)** | `PLAN_DE_PRUEBAS.md`, `BUG_TRACKER.md`, `docs/rebuild/screenshots/` |
| **Fase 12** | Build `./build` (Vercel) + ZIP `dist/emo-shift-travel-itchio.zip` | **Completada y verificada** | `vercel.json`, `scripts/sync-build.mjs`, `scripts/package-itch.mjs`, `383` archivos / `31.03 MB` ZIP |
