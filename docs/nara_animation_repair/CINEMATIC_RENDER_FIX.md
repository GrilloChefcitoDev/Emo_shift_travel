# Reparación del Render de Nara en Cinemáticas

## Cambios aplicados
1. **Separación explícita de renderizadores (`js/43_nara_rework.js`, `js/05c2_sprite_engine.js`, `js/05c3_nara_png.js`):**
   - `drawNaraGameplay(...)`: render de gameplay.
   - `drawNaraCinematic(...)`: render aislado para prólogo, recuerdos, diálogos y presentaciones de jefes. Restaura `globalAlpha = 1`, `globalCompositeOperation = 'source-over'` y `filter = 'none'`, sanea `emotion` (`'neutral'` → `'ira'`), sanea `frame` (`NaN` → `0`) y aplica fallback seguro a `idle_0` / `_lastValidFrame`.
   - `getNaraAnimationFrame(state, frameTime)`: resolución única del frame activo.
   - `window.drawNara` apunta explícitamente a `drawNaraGameplay` sin sobrescrituras silenciosas entre scripts.
2. **Escenas corregidas:**
   - `js/16_cinematics.js`: `drawStoryNara` y `drawCinemaPortrait` ahora usan `drawNaraCinematic`. Se corrigió la escala excesiva de la Escena 4 (`3` → `1.85`) y la emoción `'neutral'` → `'calma'`. `closeCinematic()` ahora restaura `Game.state = Game.currentLevel ? 'playing' : 'menu'`.
   - `js/30_memory_cinematics.js`: `drawMemoryCinematic()` usa `drawNaraCinematic` con saneamiento de emoción.
   - `js/34_boss_intro_cinematics.js`: `drawBossIntro()` usa `drawNaraCinematic` con anclaje exacto a `floorY - 26 * 2.2` (corrigiendo un desplazamiento vertical de 17 px) y emoción válida `'ira'`.
   - `css/styles.css`: layout limpio sin solapamiento entre canvas, texto y botones en `#storyIntro` y `#cinematic` a `960 × 540` y `1280 × 720`, con fondo opaco `#070b11`.
