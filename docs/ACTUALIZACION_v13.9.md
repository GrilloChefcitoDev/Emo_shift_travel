# EMO-SHIFT TRAVEL · Fondos urbanos y revisión de código v13.9

**Fecha:** 30 de octubre de 2026  
**Base:** EMO-SHIFT_TRAVEL_v13.8_UNIFIED  
**Alcance:** composición del fondo en Canvas, bug de mezcla de colores y revisión automatizada de regresión.

## Cambios

- El antiguo skyline de edificios repetidos se reemplazó por tres capas de fachadas con velocidades de parallax distintas: edificios lejanos, manzanas de barrio y estructura elevada del tranvía.
- Las fachadas suman ventanas con patrones y tonos variables, cornisas, antenas, tinacos, cables, balcones, toldos, escaleras, canaletas, faroles murales y jardineras. El cielo recibe nubes escalonadas y una luna de píxel mate; todo está dibujado en bloques de color plano.
- Los mundos distinguen sus barrios: andén/estación, zona de agua, archivo urbano, azoteas ajardinadas y recuerdos. Los detalles se apoyan en superficies arquitectónicas y no son partículas sueltas.
- Los colores conservan el matiz emocional del mundo. No se añadieron neones, degradados ni assets ajenos. El dibujo es determinista respecto a la posición de cámara. `reduceFx` mantiene el decorado y limita solo los efectos pequeños de luz/ambiente.
- `hexToRgb` ahora admite hex y `rgb(...)`, necesarios al componer las mezclas de color de las nuevas capas. Si el parser leyera una salida `rgb(...)` como hex, produciría canales `NaN` y Canvas podría conservar el `fillStyle` anterior; se cubrió esa ruta antes de integrar los fondos.
- No se editó `js/07_player.js`, el arte de Nara, controles, colisiones, física o mecánicas.

## Referencias de composición

Se tomaron principios generales de las imágenes aportadas, sin copiar arte: más detalle ambiental a varias distancias, formas reconocibles que den identidad a cada zona y luces pequeñas apoyadas en la arquitectura. Team Cherry documenta cómo aumentó color, detalle y profundidad de los fondos de *Hollow Knight* y menciona escenario adicional al frente y detrás en sus comparativas; su paseo por Green Path habla de vida ambiental, viento y cambios de luz. Noel Berry explica para *Celeste* que la iluminación debía relacionarse con el terreno y reforzar el ambiente.

- [Team Cherry — Hollow Knight: Then and Now](https://www.teamcherry.com.au/blog/hollow-knight-then-and-now)
- [Team Cherry — The Green Path](https://www.teamcherry.com.au/blog/the-green-path-a-hollow-knight-tour)
- [Noel Berry — Remaking Celeste's Lighting](https://noelberry.ca/posts/celeste_lighting/)

## Verificación

- `node --check`: 46 módulos JavaScript, sin errores de sintaxis.
- `dev/validate_levels_v9.py`: 27/27 mapas sin incidencias de reachability; L14 conserva la nota de que requiere habilidades del juego.
- `dev/test_v9_full.py`: 11/11 comprobaciones, cero errores de página o recursos inesperados.
- Se dibujaron en Chrome capturas de L1, L4, L7 y L10; sin errores de página, color incorrecto o errores de contexto.
- Capturas: `dev/artifacts/v13.9/city_background_l1.png`, `city_background_l4.png`, `city_background_l7.png` y `city_background_l10.png`.

La pasada automatizada revisa flujos y estados clave, pero no sustituye recorrer manualmente todos los niveles.

## Seguimiento de auditoría del prompt maestro · 30 de octubre de 2026

- El modo de sesión (`single`, `local-coop`, `online-coop`) tiene un único setter y nunca se guarda; volver al menú o elegir JUGAR cierra P2.
- Los eventos de conexión remota se ignoran cuando provienen de un socket ya reemplazado. Así no pisan el estado de la sesión vigente.
- El precargador solicita los cuatro frames idle que existen para Nara; sus imágenes, animaciones, controles y físicas no se alteraron.
- Se comprobó el arranque con Chrome: cero errores de página y cero solicitudes fallidas.
- Suite actualizada: **13/13 comprobaciones** aprobadas; incluye volver a jugar en individual después del co-op y eventos tardíos del socket anterior.
- BFS de solo lectura: **27 mapas, cero problemas** de punto de aparición, salida, fragmentos o destinos.

El detalle y las limitaciones de alcance están en [la auditoría del prompt maestro](AUDITORIA_PROMPT_MAESTRO_2026-10-30.md).

## Revisión posterior de cinemáticas y textos — 30 de octubre de 2026

Se revisaron muestras visuales de los tres videos de referencia que entregó el usuario. Las conclusiones, límites del muestreo y cambios quedan en [MEJORA_CINEMATICAS_REFERENCIAS_2026-10-30.md](MEJORA_CINEMATICAS_REFERENCIAS_2026-10-30.md).

- Los recuerdos tienen escenarios y objetos propios, y las intros de jefes usan fondos que corresponden a su tema.
- El diálogo se presenta sobre la ilustración para conservar visible el lugar y a sus personajes. Se añadió un movimiento de cámara discreto.
- Se actualizaron los textos del prólogo, entradas de niveles, recuerdos, jefes, ayudas y desenlaces. Se mantuvieron las instrucciones jugables y el tratamiento cuidadoso de los temas sensibles.
- No se tocaron el sprite, animaciones base o mecánicas de Nara.
- La verificación automatizada indicada arriba corresponde a la integración anterior; estos cambios nuevos no se probaron en ejecución.
