# Actualización v13.25.1 — menú inicial fuera de pantalla

**Fecha:** 29 de noviembre de 2026  
**Base:** v13.25_UNIFIED  
**Síntoma:** al abrir el juego solo se veía el fondo de estrellas y montañas; el menú no aparecía.

## Causa

La regla general `.overlay` coloca cada pantalla encima del canvas (`position:absolute; inset:0`). La clase `.menu-v19` reemplazaba esa posición por `position:relative`. Como resultado, el menú entraba al flujo normal después del canvas de 16:9 y empezaba en el borde inferior del juego. Su caja quedaba fuera del viewport, aunque JavaScript sí había activado correctamente el menú y el fondo atmosférico se dibujaba con normalidad.

## Corrección

Se añade una regla de mayor prioridad para mantener `#mainMenu.overlay` anclado a los cuatro bordes de `#gameContainer`. El contenido y la composición existentes del menú se conservan. No se toca el personaje, sus controles, la física ni las mecánicas.

## Comparación de versiones

v13.24 contiene la misma regla conflictiva de `.menu-v19`, así que volver a ella no soluciona el síntoma. La corrección se aplicó sobre el trabajo v13.25 en una carpeta hotfix independiente, preservando ambas versiones originales. La visibilidad del menú queda ligada a la clase `.show`, para retirarlo al abrir una partida.

## Verificación

- Chromium, 1440×810: el menú queda dentro del canvas y muestra logo, opciones y controles. Al iniciar L1, el menú desaparece y el nivel ocupa la escena.
- Se pulsó **JUGAR**, se eligió un nivel y se verificó que el estado cambia a juego activo.
- Una revisión independiente abrió el menú, inició L1 y movió a Nara. Chromium confirmó el cambio de estado a `playing` y el avance horizontal de la jugadora.
- Consola y recursos: sin errores de página ni solicitudes fallidas.
- `node --check`: 47/47 módulos JavaScript sin errores de sintaxis.
- `dev/validate_levels_v9.py`: 27/27 niveles sin incidencias de alcanzabilidad.

