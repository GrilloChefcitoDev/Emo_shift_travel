# EMO-SHIFT TRAVEL · v13.10 — sesión fiable y auditoría de recursos

**Fecha:** 31 de octubre de 2026  
**Base:** v13.9 · La estación vuelve a respirar  
**Alcance:** estabilidad de cooperativo, carga limpia de assets y verificación del prompt maestro.

## Cambios

- Se añadió `Game.sessionMode` (`single`, `local-coop`, `online-coop`) y `setSessionMode()` para centralizar el estado del segundo jugador. Las flags anteriores se conservan como compatibilidad, pero no se guardan.
- JUGAR, cargar un guardado y volver al menú restablecen el modo individual. El Jugador 2 aparece solo tras activar cooperativo explícitamente.
- El cliente WebSocket ignora eventos de `open`, `message`, `error` y `close` si proceden de una conexión reemplazada. Un cierre atrasado ya no apaga la sala nueva.
- El precargador pide únicamente los cuatro cuadros idle de Nara que existen. No se alteraron sus sprites, animaciones, controles, hitbox, física ni mecánicas.
- Se corrigieron los rótulos de versión actuales y se mantuvieron los informes v13.9 como historial.
- Segunda pasada cinematográfica: los recuerdos incorporan gestos y utilería animada por escena (bus, fruta, hospital, llamada, cinta, espejo, agua, casa, jardín, archivo, azotea y descenso), el prólogo sitúa a la madre en la espera y las intros de jefes hacen que cada presencia responda al diálogo. No cambia el personaje jugable ni sus mecánicas.

## Verificación

- `node --check`: 46/46 módulos sin errores.
- `dev/validate_levels_v9.py`: 27/27 mapas, cero incidencias de alcanzabilidad; L14 conserva el aviso de que requiere habilidades del juego.
- `dev/test_v9_full.py`: 13/13 comprobaciones en Chrome, incluidas las regresiones de volver a JUGAR tras co-op y el cierre tardío del socket anterior.
- QA visual y de flujo narrativo adicional en Chrome: capturas representativas del bus y la sala de espera; diálogo en nivel y apertura del prólogo verificados, sin errores de página.
- Errores de página: 0. Recursos fallidos: 0.

La suite no valida un relay público ni sincronización autoritativa entre PCs. La auditoría BFS tampoco reemplaza jugar cada recorrido manualmente. Las cinemáticas se revisaron con fotogramas representativos; todavía no se hizo una pasada visual manual de cada recuerdo y diálogo del juego.

## Registro de cambios

El análisis, las reglas de integración y el alcance de esta revisión están en [AUDITORIA_PROMPT_MAESTRO_2026-10-30.md](AUDITORIA_PROMPT_MAESTRO_2026-10-30.md). Los cambios de puesta en escena están detallados en [MEJORA_CINEMATICAS_REFERENCIAS_2026-10-30.md](MEJORA_CINEMATICAS_REFERENCIAS_2026-10-30.md). El manual completo sigue siendo la guía del jugador.
