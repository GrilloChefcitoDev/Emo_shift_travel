# EMO-SHIFT TRAVEL v12.7 — Reflejos y sesión limpia

> > Estado vigente: v13.0. Este documento conserva su valor histórico; los cambios actuales están en [ACTUALIZACION_v13.0.md](ACTUALIZACION_v13.0.md).

Corrección de sesión co-op y rediseño de criaturas · 28 de octubre de 2026

## Modo individual y co-op local

La sesión cooperativa podía quedarse activa si se regresaba a pantallas del menú dentro de la misma ejecución. Ahora volver al menú principal cierra el modo co-op, oculta el HUD de P2 y desactiva al segundo participante. El botón JUGAR aplica ese estado individual de forma explícita antes de abrir la historia o la selección de dificultad. Solo la opción CO-OP LOCAL reactiva P2. El modo no se escribe en la partida guardada, por lo que tampoco persiste al recargar el juego.

## Criaturas de jefe

- Eco Menor estrena una silueta espectral de máscara, rescoldos y manto rasgado.
- Espejo Roto ahora es un relicario de vidrio astillado con dos fragmentos laterales.
- Los ecos Voltio del nivel del Eco Menor son polillas de bobina; Hueso, usado en el encuentro del Espejo, es una polilla espectral enmascarada.
- Los clones del Espejo usan siluetas facetadas propias; el jefe final conserva su tratamiento anterior.

El rediseño es visual. Se conservan las ventanas de ataque, los tiempos, colisiones, daño, teletransporte y destrucción de clones mediante dash. Nara no fue modificada.

## Revisión

Se comprobó estáticamente el flujo de estado al volver al menú, iniciar una partida individual y activar co-op. Se validó la sintaxis de los módulos JavaScript modificados. No se ejecutó una sesión interactiva completa.


