# EMO-SHIFT TRAVEL · Auditoría y correcciones v13.6

**Fecha:** 30 de octubre de 2026  
**Base:** v13.5 UNIFIED  
**Alcance:** progresión, cinemáticas de cierre, narrativa de secretos, documentación y revisión estática.

## Hallazgos y correcciones

### Campaña y S6

El cierre de campaña dependía del indicador genérico `isFinal`. S6, una arena secreta, también lo tenía, de modo que completarla podía presentar el final principal, entregar el logro de campaña y dar por terminado el recorrido antes de tiempo. L12 es el jefe final real. Se añadió `isCampaignFinal` exclusivamente a L12 y `completeLevel()` ahora usa ese indicador. L12 conserva `isFinal` para la música y el comportamiento de su jefe; S6 ya no tiene esa marca.

### Desbloqueo y consistencia de secretos

- S5 ahora se desbloquea tras completar L9; S6 tras completar L12. El selector muestra el aviso al habilitarlos, incluso en partidas guardadas que ya habían llegado a esos hitos.
- El logro Secretista pide los seis secretos, acorde al contenido existente.
- El desenlace B toma en cuenta S1–S6, como decía su regla narrativa.
- Se añadieron recuerdos de cierre para S5 y S6, que faltaban en `MEMORIES_BY_LEVEL`.
- Las intros y pistas de S5 y S6 ahora describen lo que sus mapas contienen. Se quitaron referencias a comprar un Prisma o un Anillo, activar estatuas y entrar con poca vida: esas condiciones no existían en el código.
- Las escenas con `character: 'nara'` o `'none'` ya no agregan una segunda figura. `shadow` conserva al hermano y las claves de jefe conservan al jefe.
- El texto del final C ya no afirma que se recorrieron todos los secretos si su condición real es completar ambas rutas y S1.
- La carga de rotaciones de La Voz Original apuntaba a `la-voz-original/rotations/`, carpeta que no existe; sus ocho direcciones están en `final/rotations/`. Corregida la ruta, sin cambiar el diseño ni las animaciones del jefe.

### Guía adjunta

El documento recibido analiza un informe de Transformada de Fourier y recomienda cambiar texto para bajar detectores de IA. La versión revisada separa la precisión técnica de la especulación de detectores, marca qué resultados requieren cotejo con los datos originales y elimina las sugerencias de fabricar errores o experiencias personales. Sus pautas de ritmo y detalles concretos se aplican a la escritura del juego con fidelidad a la historia existente; el informe TDF no se trata como una especificación de diseño.

## Verificación

- `node --check`: correcto en los 46 archivos `.js` de `js/`.
- `py -3 dev/validate_levels_v9.py`: los 27 mapas tienen dimensiones válidas y no se detectan puertas ni fragmentos inalcanzables. L14 requiere habilidades, según el diseño.
- Suite Playwright: 11/11 comprobaciones pasan (arranque, 27 cargas, resorte, puerta→recuerdo→selector, cuatro jefes, música, personalización, cierre correcto de S6 y final exclusivo de L12); no hay recursos rotos fuera de los marcos opcionales del jugador. Capturas de menú, L2 y Guardián revisadas en `dev/artifacts/v13.6/`.
- Revisión del flujo en código: L12 es la única escena de cierre de campaña; S6 usa su recuerdo y regresa al selector; los seis secretos participan en las condiciones que corresponden.
- Revisión de `js/07_player.js`: sin cambios. Tampoco se modificaron sprites, controles, física o mecánicas de Nara.

El validador de mapas es una búsqueda geométrica aproximada. No ejecuta la física real, el daño de jefes o cada transición. La suite `dev/test_v9_full.py` se actualizó de 20 a 27 mapas, corrige la prueba de personalización (esa pantalla informa que está próxima) y genera capturas reales en `dev/artifacts/v13.6/`. El precargador del sprite de Nara todavía solicita ocho archivos idle opcionales (`idle_east/west_04–07.png`) que no existen; el personaje usa el primer frame para idle y los archivos existentes para interacción. Se dejó intacto el cargador y el arte del jugador para respetar la regla de no modificar a Nara. No afectan las 11 comprobaciones funcionales ni generan recursos faltantes en los demás sistemas.

## Archivos tocados

- Código: `index.html`, `js/05_levels.js`, `06_game_state.js`, `15_level_manager.js`, `16_cinematics.js`, `20_screens.js`, `30_memory_cinematics.js`, `38_boss_animations.js`; herramientas de auditoría en `dev/`.
- Documentación vigente: `README.md`, `CHANGELOG.md`, `docs/COMO_FUNCIONA_EL_JUEGO.md`, `docs/GUION_HISTORIA_COMPLETA.md`, `docs/REFERENCIAS_Y_ARTE.md`, `MANUAL_COMPLETO_DEL_JUEGO.md`.
- Guía revisada del documento adjunto: `C:/Users/jeiro/Downloads/Partes_posibles_IA_para_correccion_mejorado.md`.

## Límites conocidos

El cooperativo remoto sigue siendo un prototipo de sincronización de avatares, no un sistema autoritativo completo. Los recursos externos cuyo origen está pendiente siguen requiriendo registro de autoría y licencia antes de distribución pública.
