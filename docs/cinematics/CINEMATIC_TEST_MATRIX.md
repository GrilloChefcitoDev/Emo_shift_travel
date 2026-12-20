# Matriz de Pruebas Cinematográficas — EMO-SHIFT TRAVEL

Ejecutada en navegador Chrome Headless vía CDP sobre la raíz del repositorio (`scratch/test_combined_nara_and_cinematics_qa.mjs`, `scratch/test_nara_repair_matrix.mjs` y `scratch/test_cinematics_qa.mjs`).

| # | Escena / Caso | Resultado | Evidencia / Notas |
| :-: | :--- | :---: | :--- |
| 1 | Nueva partida e intro completa (12 beats) | **PASÓ** | `3_PROLOGUE_960x540` (`count: 12`, `noOverlapTextActions: true`) |
| 2 | Intro saltada | **PASÓ** | Cierre limpio a `showDifficultySelect()`, guarda `prologue_intro` |
| 3 | Primera entrada al Andén Cero (`L1`) | **PASÓ** | `05_l1_clean_banner_nara_tomas.png` (sin solape con banner de refugio) |
| 4 | Primer encuentro con Recuerdo de Tomás (`L1`) | **PASÓ** | Sprite Tomás v3 + retrato nostálgico `96×96` + pose `talk` |
| 5 | Reencuentro con Recuerdo de Tomás (`L4`) | **PASÓ** | Diálogo contextual + diálogo reactivo a progreso |
| 6 | Entrada a las cinco regiones (`L1`, `L4`, `L7`, `L10`, `L12`) | **PASÓ** | 5 motivos visuales propios (`ira`, `calma`, `miedo`, `alegria`, `prism`) |
| 7 | Obtención de fragmento menor (`F`) | **PASÓ** | Microescena no bloqueante en `CinematicDirector.triggerFragmentMicro` |
| 8 | Obtención de recuerdo importante (`L4`) | **PASÓ** | `04_memory_cinematic_L4_nara_visible.png` (`showMemoryCinematic`) |
| 9 | Obtención de recuerdo secreto | **PASÓ** | `triggerRegionBanner` etiqueta `RECUERDO OCULTO` + motivo `prism` |
| 10 | Presentación de Eco Menor (`L3`) | **PASÓ** | `03_boss_intro_L3_nara_grounded.png` (Nara anclada en `floorY`) |
| 11 | Outro de Eco Menor (`L3`) | **PASÓ** | `outroActive: true`, `outroRestored: true`, paneo y retorno limpios |
| 12 | Presentación de Guardián del Silencio (`L6`) | **PASÓ** | Caída pesada vertical + sprite v2 `128×128` + `drawNaraCinematic` |
| 13 | Outro de Guardián del Silencio (`L6`) | **PASÓ** | Cierre diferenciado `BOSS_OUTRO_DATA.guardian` |
| 14 | Presentación de Espejo Roto (`L9`) | **PASÓ** | Desplazamiento translúcido + sprite v2 `128×128` |
| 15 | Outro de Espejo Roto (`L9`) | **PASÓ** | Cierre diferenciado `BOSS_OUTRO_DATA.espejo` |
| 16 | Presentación de La Voz Original (`L12`) | **PASÓ** | 4 haces emocionales + sprite v2 `128×128` |
| 17 | QTE del clímax de `L12` | **PASÓ** | `Boss.qte` reservado a `L12` (`js/10_boss.js`) |
| 18 | QTE exitoso | **PASÓ** | `qteSuccessRes: true` |
| 19 | QTE fallido | **PASÓ** | `qteFailRes: true` (respuesta diferenciada, sin bloqueo) |
| 20 | QTE simplificado / mantener pulsado (`hold`) | **PASÓ** | `qteHoldRes: true` (accesibilidad verificada) |
| 21 | Final principal (`A`) | **PASÓ** | `showFinalCinematic('A')` + canon hospital real |
| 22 | Final alternativo (`B`) | **PASÓ** | `showFinalCinematic('B')` + umbral honesto |
| 23 | Final secreto (`C`) | **PASÓ** | `showFinalCinematic('C')` + límites claros y voz propia |
| 24 | Créditos | **PASÓ** | Pantalla `#creditsScreen` con controles pausa/velocidad |
| 25 | Recarga / reinicio durante escena | **PASÓ** | `loadLevel()` limpia `exitAnim`, `bossOutro`, `fragmentMicros`, `regionBanner` |
| 26 | Interrupción / cierre sin nivel activo | **PASÓ** | `closeCinematic()` restaura `menu` si `Game.currentLevel === null` |
| 27 | Restauración de audio y controles | **PASÓ** | `finishBossOutro()` restaura `prevMusicVol` y `Game.state = 'playing'` |
| 28 | Persistencia de recuerdos | **PASÓ** | `Game.unlockedMemories` + `saveGame()` |
| 29 | Persistencia de escenas y finales vistos | **PASÓ** | `endingsPersisted: true` (`A`, `B`, `C` en `Game.stats.endingsSeen`) |
| 30 | Rendimiento a 30 / 60 / 120 Hz | **PASÓ** | `simRates: {"30":60,"60":60,"120":60}` (paso fijo 60 Hz intacto) |
| — | Playtest humano de audio/mezcla y ritmo emocional | **NO EJECUTADO** | Pendiente de validación manual del autor con altavoces/auriculares |
