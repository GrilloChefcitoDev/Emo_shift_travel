# Seguimiento de auditoría del prompt maestro · v13.10

**Fecha:** 30 de octubre de 2026  
**Fuente de especificación:** [Prompt maestro](../PROMPT_MAESTRO_CREAR_EMO_SHIFT_TRAVEL.md) y la solicitud más reciente.  
**Proyecto revisado:** EMO-SHIFT TRAVEL v13.10, actualizado desde v13.9.

## Prioridades respetadas

- Nara conserva su sprite, animaciones, controles, hitbox, físicas y mecánicas.
- Se mantiene el arte pixelado con colores planos, sin neón ni degradados.
- Se sigue el código y el grafo de niveles de v13.10 como fuente de verdad.
- No se incorporan recursos externos ni se reemplaza trabajo existente solo por cumplir una lista de una versión anterior.

## Hallazgos y correcciones

### Sesión cooperativa y eventos atrasados

El estado del segundo jugador se centralizó en `setSessionMode()` con tres valores: `single`, `local-coop` y `online-coop`. Las flags anteriores continúan como compatibilidad para los módulos que las consultan. El estado no se guarda; al volver al menú, cargar un guardado o pulsar JUGAR se inicia individual.

El cliente remoto ahora valida que los eventos `open`, `message`, `error` y `close` correspondan al WebSocket vigente. `disconnect()` invalida primero la conexión antigua. Así, una notificación tardía de una sala cerrada no apaga una sesión iniciada después.

### Recursos gráficos y continuidad del arte

El cargador de Nara pedía ocho cuadros de reposo aunque el directorio solo contiene cuatro. Se corrigió el límite de precarga sin cambiar poses, arte, animación visible, movimiento o habilidades. Las vistas de ocho direcciones de La Voz Original permanecen enlazadas a su ruta real `assets/bosses/final/rotations/`.

El lector BFS de solo lectura sobre los datos actuales comprueba los 27 mapas: punto de aparición, puerta, fragmentos y referencias al siguiente destino. La copia antigua v12.1 tenía un fragmento de L2 inaccesible; la geometría de L2 en v13.9 ya estaba corregida, así que no se trasladó ese parche a la versión más reciente.

## Verificación

El validador propio de v13.10 es de solo lectura. La auditoría BFS reportó **27 mapas y cero problemas**. Se recopilaron solicitudes de recursos y errores de página al abrir el juego; el precargador reducido ya no intenta descargar archivos ausentes.

La suite `dev/test_v9_full.py` recibió regresiones automatizadas para abandonar co-op y pulsar JUGAR en individual, y para provocar un evento `close` de un socket viejo después de conectar una sala nueva.

Tras renombrar la carpeta a v13.10, se volvió a ejecutar `node --check`, el BFS y Playwright desde la nueva ruta: **46/46 módulos, 27 mapas sin incidencias, 13/13 comprobaciones, cero errores de página y cero solicitudes fallidas**.

No se declara aquí prueba de dos PCs en redes distintas; eso requiere un relay público activo. Tampoco se afirma haber recorrido a mano cada nivel o cada patrón de jefe.
