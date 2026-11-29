# EMO-SHIFT TRAVEL v12.9 — Voces que vuelven

**Actualización de arte, narrativa y audio · 28 de octubre de 2026**

## Sprites de jefes

Los GIF y ZIP entregados en `Downloads/Bosses` ya están copiados dentro de
`assets/bosses/`. El juego usa cuadros PNG individuales con transparencia, no
el GIF como imagen animada. Las poses de reposo tienen ocho direcciones; los
clips disponibles se asignan por estado:

| Jefe | Clips integrados |
|---|---|
| Eco Menor | reposo, ataque, golpe y disolución |
| Guardián del Silencio | reposo, preparación, embestida y ataque |
| La Voz Original | reposo, entrada, preparación y ataque |
| Espejo Roto | conserva su diseño facetado: no había sprites nuevos suyos |

Las animaciones de acción se reproducen una vez al entrar en su estado y se
congelan en su último cuadro hasta el siguiente cambio. Los clips faltantes
usan el sprite procedural que ya existía. Los GIF originales y ZIP fuente se
conservan aparte para futuras ediciones; el juego no los carga.

## Cinemáticas y narrativa

La presentación de los jefes usa una casetera de colores planos; giran sus
carretes y la cinta se mueve mientras se presenta el retrato animado. Cada
frase permanece visible según su longitud, con un mínimo de 2,2 segundos y un
máximo de 4,5. Se reemplazaron amenazas genéricas por diálogos sobre cuidado,
agotamiento, miedo a responder mal y la decisión de hablar sin exigir que una
conversación repare todos los años de distancia.

La guía de historia registra un marco explícito: los personajes expresan lo
que necesitan y reconocen la perspectiva ajena; no reciben diagnósticos y el
juego no se presenta como terapia. La escritura se orienta con referencias
públicas de [CDC](https://www.cdc.gov/emotional-well-being/conversations-matter/index.html),
[APA](https://www.apa.org/pi/about/publications/caregivers/practice-settings/intervention/principles.aspx)
y [OMS](https://www.who.int/publications/i/item/9789241548205) sobre escuchar,
apoyar y comprender la carga de cuidados.

## Paleta y lectura

Se aclararon terracotas, jade, lavanda mineral, musgo y cobre sin usar neón.
La interfaz, el prólogo, la escena de recuerdo, el menú, las guías y el mundo
usan rellenos de color sólido. Se eliminaron los degradados de CSS y canvas.
Las texturas pixeladas y los cortes entre planos conservan la profundidad.

## Mecánicas enseñadas en escena

L2 tiene un cartel que se lee con E junto al resorte; explica el impulso y la
recarga del doble salto. L15 tiene otro junto a la válvula; enseña a calentarla
con Ira, cambiar a Calma y rebotar dentro del vapor con el límite vertical ya
implementado. Los postes localizan el suelo sólido al cargar el mapa.

## Audio original

Se añadieron cuatro motivos sintetizados en Web Audio, sin samples ni melodías
tomadas de canciones: **Puerta de andén** (llegada del jefe), **Hilo de cinta**
(inicio de recuerdo), **Vapor ascendente** (primer impulso de caldera) y
**Lectura de cartel**. No requieren descargar audio adicional.

## Verificación

- Se revisaron visualmente los sprites fuente en hojas de contacto. Los 128 PNG
  se decodifican correctamente; 104 cuadros de animación y 24 poses direccionales.
- Los 12 manifiestos apuntan a cuadros existentes. Se ejecutaron los 17 clips
  configurados en una simulación del cargador y no faltó ningún cuadro.
- `node --check` pasó en los 15 módulos modificados. El juego aún requiere una
  pasada visual interactiva en navegador para confirmar escala y composición
  dentro de cada arena; la simulación verifica carga y selección de cuadros.

## Referencias consultadas

- [CDC — How to Listen and Support Someone in Need](https://www.cdc.gov/emotional-well-being/conversations-matter/index.html)
- [APA — Principles for Caregiving Interventions](https://www.apa.org/pi/about/publications/caregivers/practice-settings/intervention/principles.aspx)
- [OMS — Psychological First Aid: Guide for Field Workers](https://www.who.int/publications/i/item/9789241548205)

Las fuentes orientan la escritura del juego; no se usan para diagnosticar a
los personajes ni se reutilizan activos de terceros.

