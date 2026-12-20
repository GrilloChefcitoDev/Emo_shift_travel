# CHANGELOG — UNIFICACIÓN ARTÍSTICA GLOBAL (ESTÁNDAR NARA v2)

## [Unificación Artística Global v1.0] — 2026-12-20
### Corregido
- **Wall-slide clipping (bug de captura del autor):** corregida la orientación de Nara al deslizarse por muros (`renderFacing = -p.wallDir` y ajuste al ras del muro) para que palma y bota se apoyen contra la plataforma sin atravesarla.
- **Halos circulares borrosos:** eliminados los `ctx.arc` / `ctx.ellipse` semitransparentes detrás de la aureola, farol, poción, escudo, `hitFlash` y NPCs; sustituidos por destellos pixel-art nítidos y sombras de contacto limpias.
- **Agujeros en el terreno (`ctx.clearRect`):** corregido el bug histórico de `drawGroundTile()` que perforaba píxeles transparentes en las esquinas de las piedras del suelo.

### Añadido y Rediseñado
- **7 NPCs unificados a `64 × 64` (2 frames animados)** en `assets/char/npcs_v2/` con escala `0.85×` idéntica a Nara v2, contorno `#141824` y biselado cálido superior-izquierdo.
- **Sistema de 19 retratos pixel-art `96 × 96`** en `assets/portraits/` (`8` expresiones de Nara + `7` NPCs + `4` Bosses) integrado en Diálogos, Cinemáticas y Diario del Andén.
- **Tilesets biselados 4-tonos Terraria × Voxel 2D** en `js/09_world_art.js` para los `5` mundos + tiles interactivos (`B`, `X`) y fondos parallax (`cityDistrict`) armonizados.
- **Unificación tonal global de UI, Menús, HUD y Cinemáticas** en `css/styles.css` y `js/16_cinematics.js` usando la paleta maestra de Nara v2 (índigo-pizarra `#0d141d`/`#182534`, latón `#e6c273`, coral `#d8765c` y pergamino `#f5ebd6`).
