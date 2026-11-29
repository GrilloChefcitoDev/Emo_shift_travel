# Actualización v13.25 — mapa, legibilidad y narrativa

**Fecha:** 29 de noviembre de 2026  
**Base:** EMO-SHIFT TRAVEL v13.24  
**Objetivo:** convertir las observaciones y el prompt maestro entregados en correcciones visibles y compatibles con el juego actual.

## Cambios aplicados

- **Prólogo adaptable:** ahora ocupa el viewport y acomoda su lienzo, texto y botones en pantallas verticales. Se elimina el desbordamiento horizontal. **CONTINUAR** y **SALTAR** siguen disponibles; SALTAR es un botón, no un control deslizante.
- **Mapa de campaña:** los niveles se agrupan por etapas calculadas desde el grafo de progresión. Las líneas conectan `LEVELS[key].next` y `LEVEL_NEXT`, incluyen bifurcaciones y convergencias, y rodean los nodos cuando una salida salta varias etapas. Los seis secretos quedan en una sección separada porque son desvíos opcionales y no prerequisitos de campaña.
- **Trampolín de L2:** el plano visual ya declaraba el punto del resorte, pero el constructor solo lo dibujaba cuando encontraba un resorte preexistente en la plantilla antigua. L2 llegaba al juego sin ninguno. Los puntos declarados de resorte, válvula y máquina expendedora pasan a ser autoritativos y ahora aparece el resorte tutorial en su posición planeada. No cambió su impulso ni el movimiento de Nara.
- **Recuerdo que se quedaba encima del menú:** el temporizador anti-bloqueo de 6 segundos cortaba los recuerdos legítimos de 700–850 frames y dejaba el estado interno activo mientras se abría el selector. El límite ahora se calcula a partir de la duración del recuerdo, con margen y salida de emergencia.
- **Tamaños de texto:** quedan estandarizados para tienda, inventario, mapa y créditos: etiquetas desde 12 px, descripciones desde 14–15 px, roles de crédito 14 px y nombres/detalles 16–20 px. Los diálogos se conservan en 19 px en escritorio y 16 px en móvil.
- **Tienda e inventario:** los paneles se adaptan al alto real del viewport, la tienda usa filas con espacio para precio y botón, y ambos conservan la escena visible cuando corresponde. Los costes y el saldo se nombran como PTS de forma consistente. La máquina exterior ya era un puesto pixel-art anclado al suelo; se conserva su sprite existente.
- **Créditos:** mantienen desplazamiento automático pausado y navegación en ambos sentidos. Se reducen los brillos y se usan superficies planas y mates.
- **Cinemáticas:** se alternan acercamientos suaves al hablante, planos abiertos, dos personajes y detalles de objetos. El cierre principal ya no reproduce dos veces la escena de despertar; las tres variantes dejan claro que Nara puede hablar a su ritmo y recibir compañía.
- **Documentación:** se actualizaron README, changelog y manual; este informe registra decisiones, pruebas y alcance.

## Decisiones respecto al prompt maestro

El prompt adjunto propone reemplazar el origen de Nara y el canon ya establecido, desbloquear emociones nuevas cada cuatro niveles, rehacer jefes en tres fases, prometer resultados terapéuticos y convertir el relay actual en cooperativo en línea completo. No se incorporaron esas instrucciones porque cambiarían historia y mecánicas ya definidas, y chocan con las restricciones anteriores de conservar a Nara y su juego. Tampoco se afirma que un juego pueda sustituir apoyo profesional ni que esta edición sea comparable a una producción AAA.

El estilo sigue siendo pixel-art con colores mate y fondos legibles. No se añadió un logo de Clarity Studio: el archivo fuente oficial no se entregó. El relay WebSocket permanece descrito como prototipo y no se presenta como multijugador en línea terminado. Los nombres, licencias y recursos existentes no se alteraron.

## Verificación

- `node --check`: **47/47** módulos JavaScript sin errores de sintaxis.
- `dev/validate_levels_v9.py`: **27/27** mapas con alcanzabilidad estática; sin incidencias detectadas.
- `dev/test_v9_full.py`: **15/15** comprobaciones heredadas aprobadas. Incluye resorte de L2, transición de salida → recuerdo → selector, sesión individual después de co-op, sprites direccionales, los cuatro jefes y recursos.
- Revisión Chromium con capturas en **1280×800** y **480×800**: 27 nodos del mapa, 25 conexiones de campaña, prólogo sin desbordamiento horizontal, textos de tienda móvil de 14 px, sin recorte del catálogo y sin errores de página.
- Evidencia de revisión visual: `dev/artifacts/v13.25/`.

Las comprobaciones estáticas y de navegador no reemplazan una partida manual completa en todos los dispositivos. La campaña local se puede revisar nivel por nivel para evaluar el ritmo de salto y los patrones de jefe.

## Archivos modificados

`index.html`, `css/styles.css`, `js/05_levels.js`, `js/15_level_manager.js`, `js/16_cinematics.js`, `js/20_screens.js`, `js/29_shop.js`, `README.md`, `CHANGELOG.md`, `MANUAL_COMPLETO_DEL_JUEGO.md` y este informe.
