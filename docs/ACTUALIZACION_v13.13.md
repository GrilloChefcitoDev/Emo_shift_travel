# Actualización v13.13 — revisión del archivo v13.5 y pase de diseño

**Fecha:** 31 de octubre de 2026  
**Base:** EMO-SHIFT TRAVEL v13.12.  
**Tipo de cambio:** auditoría de procedencia, narrativa, progresión y feedback de combate.

## Decisión

No se importaron recursos visuales ni código del ZIP. El archivo se llama `EMO-SHIFT_TRAVEL_v13.5_Z.ai.zip`, pero su raíz interna declara `EMO-SHIFT_v13.2.1`. La revisión cubrió 408 archivos. Tras normalizar la carpeta de recursos del ZIP contra `assets/`, los grupos de arte, audio, animación y datos de jefes/enemigos comparados tuvieron **cero archivos exclusivos y cero diferencias de bytes**.

## Qué se conservó

- Los sprites y manifiestos existentes de `assets/bosses/`, `assets/enemies/`, `assets/char/`, `assets/objects/`, `assets/palettes/` y música ya contienen el material del archivo.
- Los README de jefes y enemigos terrestres ya tienen equivalentes en la carpeta organizada de assets.
- El selector de niveles por capítulos, el inventario actual y las escenas animadas de jefes siguen siendo las implementaciones conectadas al runtime.

## Qué no se importó

- `css/v13.5_pixelart.css` sí está enlazada en el ZIP, pero fuerza reglas con `!important`, gradientes radiales/desenfoque y depende de fuentes descargadas. Su mapa apunta al DOM anterior y no concuerda con la paleta plana y la jerarquía actual.
- `js/39_pixelart_ui.js` también está enlazado en el ZIP e integrado con sus pantallas e inventario. Su `renderPath()` reemplaza la composición actual por un camino vertical largo, y su `bossSplash()` solo está definido, sin llamada desde la secuencia de jefes de esa versión.
- Los módulos que sí tienen homólogos difieren, pero son revisiones antiguas de sistemas que ya recibieron correcciones posteriores en v13.12. No se reemplazaron archivos funcionales por copias antiguas.

## Archivos documentales

La revisión detallada está en [`REVISION_ZIP_v13.5.md`](REVISION_ZIP_v13.5.md). Se actualizó el manual, README, prompt maestro, guía técnica y changelog para dejar clara la procedencia y la decisión de no duplicar contenido.

## Pase de diseño aplicado

- Las escenas de entrada de cada nivel reciben un plano explícito (andén, bus,
  casa, hospital, agua, jardín, archivo o espejo), evitando que todos los
  recuerdos compartan el mismo fondo por accidente.
- El prólogo distingue mejor la vida con mamá, la tensión de la casa y el
  vínculo cotidiano entre Nara y Tomás sin hablar por el Tomás real.
- La fase 4 de La Voz Original tiene un ataque propio de resonancia: cuatro
  pulsos telegrafiados, ondas de suelo y un clon, con una ventana de reacción.
- Los bosses conservan el clip de ataque cuando no existe arte específico de
  daño/derrota y todos muestran una disolución visible; el final además se
  separa en cuatro pulsos emocionales.
- El escalado del juego conserva el canvas interno de 960×540 y la interfaz
  responsive existente; en pantallas estrechas reduce diálogo/prólogo y limita
  los lienzos de escena para que no se recorten.

## Verificación

- Se listó el contenido del ZIP y se compararon hashes de archivos binarios usando rutas normalizadas.
- Se revisaron las referencias `<script>` y hojas de estilo del HTML contenido, además de las implementaciones activas de boss intro, mapa y corazones.
- `node --check` pasó en los 46 módulos JavaScript.
- `py -3 dev/validate_levels_v9.py` pasó los 27 niveles sin incidencias de reachability.
- Nara, su control y las reglas base de los niveles permanecen sin cambios; las
  mejoras se limitan a la lectura narrativa, la composición de escenas y el
  feedback del combate final.

## Revisión de suelo, criaturas e inventario

- Las criaturas terrestres buscan una columna sólida real al cargar el nivel.
  Si el punto original quedó sobre un hueco, se recolocan en el apoyo más
  cercano; si no existe apoyo, no se crean. Las criaturas aéreas siguen
  existiendo solo donde su función de desafío vertical lo requiere.
- Las repisas altas reciben apoyos visibles hasta el suelo. Las válvulas
  generan una repisa de llegada cercana para que el vapor tenga una función
  clara de ascenso, en vez de quedar como obstáculo aislado.
- La reconstrucción de mapas usa perfiles por capítulo: tutorial, resortes,
  agua, vertical, aire, válvulas, calma y secretos tienen ritmos distintos;
  ya no dependen de una plantilla pseudoaleatoria compartida.
- El inventario conserva únicamente los tres consumibles reales y ahora
  distingue uso directo de efecto automático, muestra la acción disponible y
  anuncia la selección para teclado y lectores de pantalla.

## Pase final de cajas y escalado

- Las barreras `B` se rompen con dash de Ira horizontal o vertical ascendente.
  Un salto normal, una caída o un dash vertical descendente siguen chocando con
  ellas, por lo que conservan su función de bloqueo.
- La lógica de rotura comparte partículas y sonido entre las tres direcciones
  válidas, evitando estados distintos según el lado del impacto.
- Se verificaron las dimensiones de los recursos activos: Nara usa frames de
  48×48 con baseline 38 y hitbox de 18×26; las criaturas terrestres PNG van
  de 19×15 a 47×27 y se dibujan con alturas de 24–30 px; los bosses usan
  frames de 40×40 o 44×44 y `drawBossSpriteFit` los adapta a su hitbox sin
  deformar el aspecto.
- Los bosses que no tienen clips de daño o derrota propios reutilizan el clip
  de ataque como fallback animado, en vez de quedarse congelados en idle.
