# Sprites de jefes — v12.9

Los PNG de `eco-menor/`, `guardian/` y `la-voz-original/` son los activos que carga el juego. Cada GIF se decodificó a cuadros PNG con transparencia y manifiesto de tiempos; el navegador nunca reproduce los GIF originales. Las imágenes de `rotations/` provienen de las hojas de 8 direcciones suministradas para sus poses de reposo. Los GIF originales están archivados en `source_gifs/`; los ZIP originales que aportan las rotaciones están en `source_archives/`.

## Clips y uso

- **Eco Menor**: `idle` (reposo), `attack` (ataque), `hurt` (golpe) y `defeat` (disolución final, una sola vez).
- **Guardián del Silencio**: `idle`, `prepare` (aviso), `charge` (embestida) y `attack` (golpe/salto). La animación se selecciona desde los estados que ya usa el jefe.
- **La Voz Original**: `idle`, `intro` (entrada de cinemática), `prepare` y `attack`.
- **Espejo Roto** no tenía nuevos sprites en la carpeta entregada; mantiene su sprite facetado existente y su ciclo de combate actual.

Las poses inactivas usan la rotación lateral que mira hacia Nara. Preparaciones, ataques, daño y disolución cambian de clip al entrar al estado correspondiente; los clips de acción no se repiten hasta que el jefe vuelva a entrar en ese estado. Si un PNG falta o falla, el juego conserva el sprite procedural como respaldo.

Los artes de concepto JPG no se copian al runtime: son referencias visuales, no cuadros animados.
