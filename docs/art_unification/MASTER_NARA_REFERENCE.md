# REFERENCIA MAESTRA DE NARA — ESTÁNDAR OFICIAL DE PRODUCCIÓN

**Versión seleccionada como estándar:** **Nara v2** (aprobada tras la reconstrucción de personaje).  
**Archivos fuente oficiales:**
- Hoja de concepto: `docs/character_rework/nara_concept_sheet.jpg`
- Spritesheet maestro: `assets/char/nara_v2/nara_master_sheet.png` (`576 × 192`, `9 × 3` celdas de `64 × 64`)
- Atlas y anclajes por frame: `assets/char/nara_v2/nara_atlas.json` y `js/43a_nara_atlas.js`
- Retrato base: `assets/char/nara_v2/nara_portrait.png` (`96 × 96`)
- Accesorios (`6`), objetos en mano (`5`) e iconos (`11`): `assets/char/nara_v2/{accessories,objects,icons}/*.png`

## Especificación técnica de referencia (contrato para todo el juego)
- **Resolución lógica del juego:** `960 × 540` px · **Tile:** `28 × 28` px.
- **Celda de sprite:** `64 × 64` px · **Origen raíz:** `root = (32, 58)` · **Altura útil de pie:** `46 px`.
- **Escala en gameplay:** `0.85×` (`39 px` visual de pie vs hitbox física intacta `18 × 26` / `18 × 16`).
- **Proporciones:** cabeza ≈ `16 × 15 px` (ratio cabeza:cuerpo ≈ `1 : 2.15`), ojos expresivos `3 × 4 px` con punto especular blanco, cejas definidas y silueta reconocible por melena castaña en capas, bufanda coral tejida, abrigo pizarra-verde azulado, bolso lateral de casete y botas acordonadas.
- **Contorno:** `1 px` carbón `#141824` exterior + costuras internas en sombra media.
- **Iluminación:** direccional desde arriba-frente-izquierda con biseles superiores cálidos y sombras frías.
- **Anclajes anatómicos:** `10` puntos por frame (`root`, `feet`, `pelvis`, `waist`, `torso`, `back`, `neck`, `head`, `handBack`, `handFront`) transformados dentro de una única matriz raíz.

## Correcciones técnicas aplicadas sobre Nara v2 en esta unificación
1. **Wall-slide (`p.state === 'wall'`):** al deslizarse por una pared a la derecha (`wallDir = +1`) o izquierda (`wallDir = -1`), Nara ahora orienta su renderizado mirando **hacia afuera de la pared** (`facing = -wallDir`) con la palma y la bota apoyadas al ras del muro, eliminando el clipping de brazo/cabello visto en la captura del autor.
2. **Eliminación de halos borrosos `ctx.arc`:** sustituidos en `halo`, `lantern`, `potion` y `shield` por destellos pixel-art nítidos de `1–2 px`.
