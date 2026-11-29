# EMO-SHIFT TRAVEL v12.2 — La cinta incompleta

> > Estado vigente: v13.0. Este documento conserva su valor histórico; los cambios actuales están en [ACTUALIZACION_v13.0.md](ACTUALIZACION_v13.0.md).

Actualización de progresión, narrativa y presentación visual · 27 de octubre de 2026

## Alcance

Esta actualización conserva íntegros el modelo, los sprites y las animaciones de
Nara. Los cambios están en el grafo de niveles, las escenas narrativas, el arte
de enemigos, los fondos de cinemática y los documentos del proyecto.

## Progresión y escenas

- `LEVEL_NEXT` contiene los destinos de respaldo; `LEVEL_SELECT_ORDER` solo
  organiza el menú. Cambiar el orden del archivo no cambia la campaña.
- Se eliminaron los saltos al siguiente `Object.keys(LEVELS)` cuando faltaba una
  ruta. Un nivel sin destino ahora queda al final de su rama y deja una señal de
  diagnóstico en consola.
- Las ramas convergen con sentido: tras L6 se puede explorar L15 o el arco L17–L18;
  ambas opciones llevan a L7. L10 habilita L11 o L16; L11 ofrece L12, L14 y L19,
  que converge en L12. Los secretos conservan sus condiciones propias.
- Completar un nivel con escena asociada siempre presenta el cierre narrativo,
  también al repetirlo si ya se había visto. El requisito actual de fragmentos
  para abrir la salida se conserva; `unlockedMemories` registra el coleccionable
  y ya no suprime la escena.
- La vista de recuerdos incorpora horizonte, vías, luces y partículas; las escenas
  de jefes usan sus sprites de combate, no el retrato circular provisional.

## Historia

El prólogo y los recuerdos sitúan la distancia entre Nara y su hermano en hechos
cotidianos: enfermedad de un familiar, turnos de cuidado, cuentas de farmacia,
partidos perdidos, cansancio, mensajes de voz y llamadas aplazadas. Ninguno de los
dos comprende del todo la carga del otro. El viaje pasa de la culpa y las
suposiciones a escuchar, pedir ayuda, repartir tareas y aceptar que extrañar a
alguien puede convivir con seguir adelante.

La intención es mostrar emociones mediante decisiones y recuerdos concretos,
sin convertir un diagnóstico o una tragedia en explicación única del conflicto.
Los enemigos y jefes siguen siendo metáforas del mundo emocional; las personas
son responsables de sus elecciones, se equivocan y pueden reparar parte del daño.

## Dirección visual

- Se mantienen las proporciones, paleta y píxeles de Nara tal como estaban.
- Se repararon claves de color que dejaban agujeros en las paletas de Voltio y
  Pétalo.
- Las escenas usan profundidad por capas y motivos de estación para conectar
  visualmente los capítulos: rieles, luces distantes, reflejos y bruma.
- Las cinemáticas de jefe y los recuerdos reutilizan el arte de jefe existente para
  evitar diseños provisionales incongruentes.

## Referencias consultadas

- **GRIS**: evolución emocional expresada en el mundo, la paleta y las habilidades.
  Referencia útil para vincular emoción y progresión visual; esta actualización
  aplica la idea a la gramática ferroviaria propia del proyecto.
  [Nomada Studio — GRIS](https://nomada.studio/gris-game/)
- **Celeste**: plataformas de precisión con una historia íntima de autoconocimiento.
  La referencia anima a que cada reto físico acompañe el estado del personaje.
  [Sitio oficial de Celeste](https://www.celestegame.com/)
- **COCOON**: mundos distinguibles y reglas centrales que se combinan para resolver
  problemas. Sirve como referencia para que cada estación tenga lectura y mecánica
  propias, sin replicar sus orbes ni sus acertijos.
  [Annapurna Interactive — COCOON](https://annapurnainteractive.com/es-419/games/cocoon)
- **Spiritfarer**: relatos de vínculo y despedida construidos con escenas y
  convivencia. Inspira el tono cuidadoso de los recuerdos y la importancia de los
  gestos diarios.
  [Thunder Lotus — Spiritfarer en Steam](https://store.steampowered.com/app/972660/Spiritfarer/)

Estas referencias son análisis de diseño, no permiso para reutilizar personajes,
escenas, música, textos, sprites ni otros recursos protegidos.

## Archivos principales

- `js/05_levels.js`: grafo y orden de selección.
- `js/15_level_manager.js`: resolución de destinos y cierre narrativo de nivel.
- `js/16_cinematics.js`: prólogo ampliado.
- `js/30_memory_cinematics.js`: recuerdo, escenario visual y sprites de jefe.
- `js/36_enemy_sprites.js`: paletas de enemigos.
- `js/20_screens.js`: orden estable de la selección.

## Compatibilidad y verificación

El guardado y las mecánicas del jugador conservan su formato. No se cambió
`js/07_player.js` ni ningún sprite de Nara. El código se revisó estáticamente para
mantener los nombres de nivel, las rutas y las referencias entre módulos; no se
ejecutó una partida automatizada en esta actualización.


