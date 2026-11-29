# EMO-SHIFT TRAVEL · Integración v13.3

**Fecha:** 29 de octubre de 2026  
**Base:** copia de `EMO-SHIFT_TRAVEL_v13.2_UNIFIED`  
**Tipo:** revisión integrada de interfaz, narrativa, niveles y combate; candidata de trabajo.

## Resumen

Se preparó una carpeta v13.3 a partir de la versión más reciente que entregó el usuario. Los ZIP de código y recursos v13.2 coinciden con los archivos ya instalados: 72/72 fuentes y 349/349 recursos. La distribución v13.1 se conservó como referencia y no reemplazó la versión reciente.

## Cambios

### Presentación

- Silkscreen Regular/Bold se incorpora como fuente local, a tamaño legible en títulos, tarjetas, inventario, pausa y UI. El texto largo mantiene una tipografía de lectura sin pixelar los párrafos.
- Las secuencias de historia del prólogo se dibujan a doble resolución, sin suavizado: sala de espera, recuerdo compartido de la infancia, tensión doméstica sugerida, cinta y transformación al Andén Cero.
- La barra de controles fija inferior se retiró del flujo visual; pausa muestra la guía real de controles reasignados y segundo jugador local.
- Inventario sobre el escenario con transparencia, suspensión del estado de juego, tres objetos de imagen pixel-art y textos ampliados.
- El HUD de vida utiliza corazones SVG de píxel, con estado entero, vendado, agrietado, crítico y vacío.
- El mapa de selección organiza niveles por capítulo y traza una ruta vertical ondulante que conserva la progresión del grafo.
- La sombra de contacto del enemigo terrestre se retira; el jugador principal ya estaba renderizado sin sombra. Se conserva el tratamiento propio del hermano espiritual según el diseño previo.

### Combate y niveles

- Espejo Roto: separación lateral de 112 px (antes 148), recuperación de 72 frames, vulnerabilidad durante calma y recuperación, y margen de golpe 8 px. Vida por fase se conserva. La señal de teletransporte sigue siendo visible.
- L19 se sustituyó por un recorrido de 120×18: suelo continuo salvo cuatro huecos de dos tiles, cuatro checkpoints, puerta anclada al final, barrera destructible y un desvío alto opcional con plataformas de Miedo.
- Los fragmentos de memoria sin superficie debajo se reubicaron automáticamente en la plataforma accesible más cercana; los de agua, resorte o plataformas de Miedo se apoyan en sus superficies jugables.
- Se eliminó el círculo de aura decorativo de enemigos y jefes y se retiró la sombra de apoyo de criaturas y fragmentos. Se conservan los indicadores circulares que explican ataques del jefe y la apariencia excepcional del hermano guía.
- El análisis BFS encontró un fragmento inaccesible en L2; se movió a una posición alcanzable.
- La secuencia de cierre ya no busca `#ctrlHint` después de retirar la barra de controles, evitando un acceso nulo al salir de las escenas de nivel.

### Historia y tono

- Tomás está vivo en el hospital y recibe atención después de una crisis suicida; el juego no explica método ni reduce la crisis a un solo desencadenante.
- El NPC es explícitamente el recuerdo positivo de Tomás creado por Nara. No conoce ni sustituye la voz presente del hermano.
- La violencia familiar se comunica por la puerta cerrada, el miedo aprendido y sus efectos en la familia, no mediante golpes o escenas gráficas.
- Los finales describen una conversación inicial, no una curación ni una promesa de que todo se arregló. Nara pide apoyo y no se le asigna la responsabilidad de salvar a su hermano.
- El guion maestro se actualizó en `docs/GUION_HISTORIA_COMPLETA.md`.

## Verificación realizada

- `node --check`: pasó para los módulos JS editados.
- Estructura de mapas por Node VM: 27 mapas evaluados, 18 filas y 120 columnas cada uno; L19 tiene un punto P, una puerta vertical D en dos tiles y dimensiones correctas.
- Auditoría de ubicación: todos los P/T/C/V/M quedan sobre suelo, las posiciones Q tienen suelo local y todos los fragmentos F quedan sobre un tile de apoyo; cuatro checkpoints de L19 y saltos de dos tiles confirmados.
- `dev/validate_levels_v9.py`: adaptado a lectura de solo lectura y extracción JS con Node VM. El BFS no señaló objetos F inaccesibles; L14 declara que su puerta requiere habilidades, conforme al diseño. El análisis BFS es geométrico aproximado y no prueba aceleración, hitboxes, resortes, vapor, estado del enemigo ni temporización.
- No se completó una sesión visual del navegador: la política de seguridad bloqueó abrir la ruta `file://` local en CUA. Quedan por verificar desde el juego real los overlays, el paso de nivel→cinemática→mapa, la lectura en distintas resoluciones, las colisiones completas del jefe y todos los spawns.

## Límites de esta integración

- No se hizo una revisión pixel a pixel de los 27 mapas en ejecución ni una prueba manual de cada enemigo/objeto.
- No se modificaron las físicas, acciones ni animaciones base del jugador. No se afirma compatibilidad de controladores que no se ensayaron.
- Los recursos de itch.io siguen pendientes de autor y licencia; el crédito y el registro deben completarse antes de una publicación pública.
- El cooperativo por red continúa siendo prototipo de sincronización de avatares y no de simulación autoritativa.

## Validación repetible

```powershell
node --check js/05_levels.js
node --check js/10_boss.js
node --check js/16_cinematics.js
C:\Users\jeiro\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe dev/validate_levels_v9.py
```

