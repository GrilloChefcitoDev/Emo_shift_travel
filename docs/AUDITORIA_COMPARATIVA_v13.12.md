# Auditoría comparativa de versiones y prompts — v13.12

**Fecha:** 31 de octubre de 2026

## Alcance y materiales consultados

- Código y documentos de trabajo v13.11, incluidos `PROMPT_MAESTRO_CREAR_EMO_SHIFT_TRAVEL.md`, `MANUAL_COMPLETO_DEL_JUEGO.md`, `CHANGELOG.md`, el informe v13.11 y las capturas de `dev/artifacts/v13.11/`.
- Código v13.10 y sus capturas en `dev/artifacts/v13.10/`.
- Código v12.1 disponible localmente, incluido `js/05_levels.js`, `docs/informe_v12.1.md` y sus reglas de niveles.
- Instrucciones persistentes del usuario en esta conversación: preservar a Nara y sus mecánicas; pixel-art sin neón; escenas fluidas y sobrias; objetos con función; diversidad de niveles; revisar la orientación de sprites; actualizar manuales e informes.

Los adjuntos históricos citados en mensajes anteriores no están todos replicados como archivos independientes dentro de esta carpeta. La comparación de “prompts” contrasta el prompt maestro local con las especificaciones escritas en la conversación; no atribuye contenido a adjuntos que no se pudieron volver a abrir en esta revisión.

## Comparación

| Área | v12.1 disponible | v13.10 y v13.11 | Decisión v13.12 |
|---|---|---|---|
| Mapas | Diseños ASCII particulares; la silueta y mecánicas varían más entre algunos niveles. El validador histórico registraba objetos inalcanzables. | `rebuildLevelRoute()` vuelve a generar 27 mapas sobre una estructura común, con diferencias de altura y adornos, pero repite la forma general. | Mantener la corrección automatizada donde ayuda, pero excluir L19 del patrón común y conservar un diseño particular con descansos y desvío opcional. Repartir mecanismos solo donde enseñan o habilitan algo. |
| Historia y diálogos | Menos extensa y con premisas previas de la historia. | La versión actual desarrolla la espera hospitalaria, a Tomás como hermano vivo y al hermano guía como recuerdo, con cuidado sobre salud mental y responsabilidad familiar. | Mantener la narración actual; no reemplazarla por el texto más corto de la copia antigua. |
| Interfaz | Capturas previas muestran texto y tarjetas más pequeños. | v13.11 establece tamaños de texto, rediseña mapa, tienda, inventario y créditos. | Conservar el estándar visual actual y ajustar solo donde la prueba visual lo requiera. |
| Cinemáticas | Las capturas disponibles muestran escenas más simples, pero no hay una captura equivalente a cada plano actual. | Más escenas tienen ambientación y movimiento, aunque algunas heredaban paredes/props repetidos. | Reducir el decorado genérico y hacer que ventanas y utilería dependan de la escena. Movimiento medido y lectura del diálogo antes que añadir objetos. |
| Sprites | Los registros anteriores detectan errores de orientación en algunos enemigos. | Ratico ya tenía un override que consideraba “hacia atrás” dos cuadros inclinados. | Los seis cuadros originales apuntan al este; una única orientación base evita que la carrera invierta el rostro a mitad de ciclo. |
| Jugador | Nara conserva el conjunto visual previo. | Mismo modelo y mismas reglas principales. | Mantenerlo intacto, incluidos sprite, control, física y mecánicas. |

## Evaluación

La versión actual es mejor en historia, texto, interfaz y soporte funcional, pero el molde único de generación había empobrecido la identidad de ciertos recorridos. No conviene volver globalmente a v12.1 porque sus mapas tienen problemas previos registrados; sí conviene recuperar diseño local donde una geometría hecha a mano comunica mejor una intención. Las escenas también ganan al quitar repetición, no al sumar más piezas.

## Reglas de revisión derivadas del prompt

1. Comparar las versiones antes de reemplazar una parte que funciona.
2. No cambiar el jugador principal ni sus mecánicas.
3. Mantener pixel-art, color mate y lectura de siluetas.
4. Una animación puede comunicar con anticipación, pausa, easing y movimiento breve; más sprites/props no son requisito de calidad. Las cámaras narrativas usan un desplazamiento lento por escenario en vez de cortes de escala por línea.
5. Cada resorte, válvula, cartel, enemigo o coleccionable debe tener una función alcanzable y no repetirse sin razón.
6. Revisar dirección por secuencia completa y por movimiento real; no interpretar una pose inclinada como inversión del sprite.
7. Documentar la cobertura real de las pruebas y no convertir BFS en garantía de juego manual.

## Hallazgos implementados

Consulta [ACTUALIZACION_v13.12.md](ACTUALIZACION_v13.12.md) para los cambios por archivo y la QA ejecutada.
