# EMO-SHIFT TRAVEL — Decisiones de Reconstrucción (Fase 0)

**Fecha:** 2026-12-20

---

## 1. Resolución de conflicto narrativo (registro obligatorio)
- **Conflicto detectado:** Documentos y código previos (`docs/GUION_HISTORIA_COMPLETA.md`, `docs/redesign/02_BIBLIA_NARRATIVA_Y_CANON.md` y la pasada de Prompt 07) presentaban a **Tomás** como paciente hospitalizado y a Nara esperando fuera.
- **Resolución vinculante (Sección 1 del Prompt Maestro):** Se adopta como **único canon oficial** la historia decretada por el autor:
  - **Nara** es una niña/joven que ha vivido una situación familiar difícil y queda en **coma / inconsciencia profunda tras ser atropellada**.
  - **Tomás**, su hermano mayor, acude al hospital, le coloca **auriculares** y reproduce una **cinta musical infantil** original que funciona como ancla emocional.
  - **El Andén Cero** es un espacio liminal entre la mente, la vida y la muerte habitado por recuerdos, emociones y almas perdidas.
  - **Tomás no es omnisciente:** su voz y música cruzan parcialmente a través de la cinta, y breves **interludios del hospital** muestran su perspectiva humana junto a la cama de Nara.
  - **Decisiones y 3 finales reales:** (A) Regresar a la vida, (B) Permanecer en el umbral con asuntos pendientes, (C) Final Secreto *La Frecuencia Verdadera* — sin romantizar la muerte ni culpabilizar a Nara.
- **Acción:** Todos los textos en runtime (`16_cinematics.js`, `30_memory_cinematics.js`, `32_brother_npc.js`, `34_boss_intro_cinematics.js`, `38_lore_fragments.js`, `41_narrative_choices.js`, `05_levels.js`) se unifican a este canon en español latinoamericano sobrio y natural. Los documentos previos de `docs/redesign/` quedan archivados como referencia histórica.

---

## 2. Decisión de arquitectura técnica (Sección 2.3)
- **Motor / tecnología elegida:** **HTML5 Vanilla + Canvas 2D (`960 × 540` lógico, `imageSmoothingEnabled = false`, paso fijo `60 Hz`) sin frameworks ni bundlers externos.**
- **Justificación verificable:**
  - Cero dependencias de compilación en navegador → arranque instantáneo, tamaño reducido (`~32 MB`, dominado por los 9 MP3 del autor), 100 % compatible con **itch.io** (HTML5 ZIP) y **Vercel** (estático).
  - La base modular ya posee carga de sprites PNG reales del autor (`05c3_nara_png.js`, `05c4_enemy_png.js`, `38_boss_animations.js`), paso fijo estable (`19_game_loop.js`), físicas afinadas (`07_player.js`) y mapa topológico (`20_screens.js`).
  - Se reconstruyen y amplían de raíz los subsistemas débiles: menú principal y UI (`index.html`, `css/styles.css`), personalización real (`23_customize.js` + `05c3_nara_png.js`), IA modular y nuevos arquetipos de enemigos (`07_player.js`, `05c_asset_sprites.js`, `36_enemy_sprites.js`), narrativa/diálogos ramificados/decisiones/interludios/almas perdidas (`41_narrative_choices.js`, `32_brother_npc.js`, `16_cinematics.js`, `30_memory_cinematics.js`, `34_boss_intro_cinematics.js`), guardado versionado v10 (`06_game_state.js`), y empaquetado dual Vercel + itch.io ZIP (`scripts/sync-build.mjs`, `scripts/package-itch.mjs`).

---

## 3. Clasificación de reutilización de recursos existentes (Objetivo 7)

| Recurso | Decisión | Motivo |
|---|---|---|
| `assets/ui/logo.png` (Logo EMO-SHIFT TRAVEL) | **Conservar** | Logo original de alta identidad del autor; se integra como protagonista limpio en el menú. |
| `assets/logos/logo-landscape.png` y `logo-256.png` ("Clarity") | **Archivar** | Causaban doble logo confuso sobre el menú principal; se retiran del menú/cinemática sin borrarlos de disco. |
| `assets/musica/*.mp3` (9 pistas) | **Conservar** | Banda sonora propia integrada en `02_audio.js` (se excluye el duplicado `assets/music/` en publicación). |
| `assets/char/*.png` (Nara + hermano, 46 PNG) | **Adaptar** | Sprites pixel-art válidos del autor; se añade anclaje preciso de accesorios/bufandas y halo/contorno legible. |
| `assets/enemies/*.png` (100 PNG) + `36_enemy_sprites.js` | **Adaptar + Ampliar** | Se conservan los 8 sprites y se añaden 2 arquetipos pixel-art originales (`centella` y `centinela`) con contorno luminoso para no perderse en fondos oscuros. |
| `assets/bosses/` (156 archivos) | **Conservar** | Animaciones direccionales reales de los 4 jefes. |
| `assets/fonts/Silkscreen*.ttf` | **Conservar** | Tipografía pixel-art nítida con licencia OFL incluida. |
| `assets/ui/hearts/*.svg` | **Conservar** | Corazones pixel-art con estados de daño legibles. |
| `js/23_customize.js` ("Próximamente") | **Rehacer** | Se reactiva como personalización funcional con vista previa animada y aplicación real en gameplay. |
| `js/16_cinematics.js` y `js/30_memory_cinematics.js` | **Rehacer** | Reescritos al canon oficial de Sección 1 + interludios de hospital + 3 finales por decisiones. |
| `EmoShiftTravel_v13.28.zip` | **Archivar** | Respaldo histórico preservado sin modificar. |
