# EMO-SHIFT TRAVEL — v13.26 · Rutas entre recuerdos

**Versión integrada** basada en v13.25.1. Rehace el selector como un mapa de aventura por biomas, conecta las salidas para que la campaña siga sin volver al mapa entre niveles, rediseña las rutas existentes, añade tres niveles y reliquias opcionales para el cierre. El arte usa rampas mates compartidas y motivos distintos por región. Nara conserva su sprite, físicas y controles. Consulta el [informe v13.26](docs/ACTUALIZACION_v13.26.md), el [manual completo](MANUAL_COMPLETO_DEL_JUEGO.md) y el [historial](CHANGELOG.md).

**Grillo Studio · Concepto e historia: Jhon Didier Urbano Hernandez**

> **Para la reunión:** [Abrir presentación del core loop](00_CORE_LOOP_REUNION.html) · [Versión Markdown](CORE_LOOP_REUNION.md)

## Ejecutar y publicar

Abre `index.html` (fuente de verdad en la raíz del repositorio) en Chrome, Edge o Firefox y haz clic o pulsa una tecla para habilitar el audio. El juego principal es estático y no necesita servidor. El relay remoto es experimental y no sincroniza el estado de combate.

- **Verificar sintaxis JS:** `npm run check:js` (`node scripts/sync-build.mjs --check-only`).
- **Regenerar carpeta de publicación `./build`:** `npm run build:web` (`node scripts/sync-build.mjs`). Excluye recursos de desarrollo/duplicados no usados en runtime; GitHub Pages ejecuta este paso automáticamente desde `.github/workflows/deploy-pages.yml`.
- **Documentación de la renovación (Prompts 01–12):** disponible en `docs/redesign/`.

## Lo que cubre esta integración

- Tipografía Silkscreen pixel-art y textos de navegación/diálogo de mayor tamaño.
- Mapa de aventura serpenteante por zonas, con bifurcaciones, secretos visibles al descubrirse y navegación con flechas/Enter.
- Continuidad directa entre niveles: las salidas únicas cargan el siguiente tramo; en bifurcaciones se elige el destino en una parada breve. El mapa completo queda opcional.
- Tres niveles nuevos (L22–L24) entre L21 y el final. Cada uno incluye una reliquia lateral opcional; las tres ayudan a abrir el cierre C.
- Veinticinco perfiles geométricos distintos para las rutas reconstruidas, además del plano propio de L19 y las arenas de jefe.
- Paletas de cielo, piedra, césped y utilería diferenciadas por región; hitos arquitectónicos pixel-art sin neón.
- Inventario translucido sobre el mundo; se congela el juego mientras está abierto.
- Controles y guía en pausa, sin la barra fija de controles de abajo.
- Corazones pixel-art con estados de daño y HUD accesible por texto.
- L19 rediseñado como ruta principal clara con checkpoints y detour opcional.
- Espejo Roto con ubicación cercana, recuperación prolongada y daño legible.
- Cierre narrativo con subtítulos compactos y utilería de estación visible.
- Tienda reconstruida como puesto pixel-art, con categorías y estados de compra claros.
- Resortes de L2/L10 recolocados y animación de Ratico orientada correctamente.
- Pausa e inventario sin textos cruzados; puertas finales sobre suelo y fragmentos fuera del agua. Fondo urbano pixel-art con capas, fachadas y detalles propios de cada mundo.
- Sprites direccionales de La Voz Original enlazados a su carpeta real.
- Cierre de campaña separado de la arena secreta S6; seis secretos con recuerdo y progreso coherentes.
- Prólogo, diálogos y desenlaces alineados con Tomás en el hospital y su guía como recuerdo.
- Cooperativo local/remoto con modo de sesión centralizado; una conexión vieja no puede dejar activo o apagar a P2 por error.
- Precarga sin solicitudes a frames idle que no existen; no se alteraron el sprite ni las mecánicas de Nara.
- Validador de mapas de solo lectura y documentación de la edición.
- Los créditos ruedan despacio y se pueden recorrer hacia arriba o abajo; mapa e inventario usan tamaños tipográficos definidos por tokens.
- v13.25.1: menú principal anclado al viewport y oculto durante la partida.
- v13.26: mapa espacial, niveles conectados sin volver al selector, rediseño de rutas, tres niveles, reliquias opcionales y variación de arte por bioma.
- v13.25: mapa con conexiones trazadas desde `LEVEL_NEXT` y `next`, textos secundarios ampliados en tienda, inventario, mapa y créditos, prólogo sin desbordamiento horizontal y cierres narrativos sin repetición del despertar.
- Mapa en capítulos, nuevas pieles de tienda/inventario y cierres con espacios y utilería propios.
- Escenas más limpias: se quitó el rectángulo/halo de Tomás y se redujeron elementos duplicados por plano.
- Dificultad con tarjetas separadas y contraste revisado en pantalla.
- L19 recupera su ruta manual con descansos/checkpoints; las válvulas de L17 se reducen a dos ubicaciones funcionales.
- Ratico conserva la orientación al este en los seis cuadros; la dirección de movimiento controla el volteo de toda la secuencia.
- Revisado el ZIP llamado v13.5: no añade arte nuevo; sus recursos ya coinciden con la biblioteca actual y sus propuestas únicas de UI son antiguas o no están conectadas al juego.

## Documentos

- [Visión del juego v13.9](docs/VISION_DEL_JUEGO_v13.9.md): premisa, identidad, tono, mecánicas y preguntas abiertas con la estructura solicitada; sigue siendo el documento de visión vigente.
- [Manual completo](MANUAL_COMPLETO_DEL_JUEGO.md): guía vigente de historia, controles, progresión, sistemas y referencia técnica; el [manual anterior](docs/MANUAL_ARCHIVO_PRE_v13.9.md) se conserva como archivo histórico.
- [Guion narrativo](docs/GUION_HISTORIA_COMPLETA.md): historia y diálogos, sin mecánicas.
- [Informe de esta edición](docs/ACTUALIZACION_v13.10.md): correcciones de sesión, recursos y revisión automatizada.
- [Informe v13.12](docs/ACTUALIZACION_v13.12.md): auditoría de escenas, orientación, dificultad, niveles y pruebas.
- [Comparación v12.1/v13.10/v13.11](docs/AUDITORIA_COMPARATIVA_v13.12.md): qué se conserva, qué se corrige y límites de comparación.
- [Revisión del ZIP v13.5](docs/REVISION_ZIP_v13.5.md): inventario de recursos, comparación visual y decisión de integración.
- [Actualización v13.13](docs/ACTUALIZACION_v13.13.md): alcance de esta revisión, resultado y verificación.
- [Actualización v13.26](docs/ACTUALIZACION_v13.26.md): mapa de aventura, continuidad de campaña, niveles y reliquias, arte por bioma, comparación ciega y validación.
- [Actualización v13.25.1](docs/ACTUALIZACION_v13.25.1.md): hotfix del menú de inicio.
- [Seguimiento del prompt maestro](docs/AUDITORIA_PROMPT_MAESTRO_2026-10-30.md): correcciones de sesión, precarga de assets y resultados actuales de QA.
- [Revisión de cinemáticas y orientación](docs/REVISION_CINEMATICAS_Y_ORIENTACION_2026-10-30.md): causas y correcciones de los sprites duplicados y enemigos invertidos.
- [Mejora de cinemáticas, textos y referencias](docs/MEJORA_CINEMATICAS_REFERENCIAS_2026-10-30.md): revisión visual de los videos, recuerdos por escenario, diálogos actualizados e intros diferenciadas de jefes.
- [Referencias de arte](docs/REFERENCIAS_Y_ARTE.md): dirección visual y fuentes consultadas.
- [Cómo funciona](docs/COMO_FUNCIONA_EL_JUEGO.md): resumen técnico vigente.
- [Core loop para reunión](CORE_LOOP_REUNION.md): resumen jugable y propósito.

## Licencias y créditos

La tipografía Silkscreen se distribuye bajo SIL Open Font License 1.1; se incluye el texto en `assets/fonts/OFL-Silkscreen.txt`. Algunos recursos de itch.io continúan pendientes de identificar por autor y licencia; revisa el registro de v13.10 antes de una distribución pública.

© 2026 Grillo Studio.



