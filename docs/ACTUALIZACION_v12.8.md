# EMO-SHIFT TRAVEL v12.8 — La llamada que sí llega

**Actualización de contenido, narrativa y sistemas · 28 de octubre de 2026**

## Historia

Se creó el [guion completo](GUION_HISTORIA_COMPLETA.md), que amplía la historia montada con situaciones cotidianas: cuidado de un familiar, gastos de salud y transporte, turnos, agotamiento, mensajes aplazados y el peso de interpretar el silencio. Tomás no es un hermano fallecido ni una entidad: se marchó a trabajar con la tía Clara, y el reencuentro requiere hablar sin exigir que el pasado desaparezca. Los tres cierres narrativos se actualizaron para mantener ese arco.

L20, **Sala de espera**, y L21, **La llamada que sí llega**, continúan el hilo del nivel 19 hasta el cierre. Ambos incluyen recuerdos al completar el nivel. Los guardados con L19 ya terminado reciben la continuación nueva sin reiniciar la partida.

## Personaje y escena de cierre

- El pelo recibe un tinte por emoción activa dentro de una máscara rojiza de la cabeza; se conservan el dibujo base, hitbox, animaciones y controles.
- Se retiró la elipse de sombra de contacto debajo de los jugadores.
- La cinemática de recuerdo ya no mantiene sobrepuesta la notificación de nivel completado. Se suavizó el horizonte para quitar la franja que parecía una barra de progreso.
- El retrato de mamá aparece en los diálogos finales.

## Caldera y Espejo Roto

Una columna de vapor activa impulsa al personaje hacia arriba. La altura se limita a seis tiles desde que entra en la columna; salir y entrar a otra inicia una nueva referencia. La caldera ofrece una ruta aérea alcanzable y un límite verificable.

Espejo Roto mantiene una separación de seguimiento mayor. Se vuelve invulnerable durante el teletransporte y los ataques; recibe dash durante su recuperación, cuando está visible y quieto. Cada fase tiene seis puntos de vida. El ciclo conserva clones y cambios de flanco, pero estos ya no permiten derrotarlo por estar parado junto al cuerpo.

## Co-op remoto experimental

Se añadió una sala por código, cliente WebSocket y relay Node en `server/`. El host inicia el recorrido y la otra PC carga el nivel anunciado; ambos avatares se transmiten con suavizado. Para jugar fuera de la red local, despliega el relay en un host con IP/dominio público y termina TLS en un proxy; el navegador debe conectarse con `wss://`. Pasos: `cd server`, `npm install`, `npm start` para uso local.

Este es el primer hito de red, no sincronización completa: enemigos, fragmentos, daño, jefes y guardado siguen simulados por separado en cada equipo. No hay servicio público, cuentas, matchmaking ni servidor desplegado incluido. Véase [MDN WebSocket](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API) para el transporte del navegador.

## Referencias de diseño consultadas

- [GRIS — Nomada Studio](https://nomada.studio/gris-game/): expresar un recorrido emocional con color, entorno y transformación.
- [Celeste](https://www.celestegame.com/): recorrido artesanal legible y desafío basado en aprendizaje y reintento.
- [Spiritfarer — Thunder Lotus](https://thunderlotusgames.com/games/spiritfarer/): vínculo, cuidado cotidiano y despedida como centro de la historia.

Se toman principios de narrativa y legibilidad; no se reutilizan personajes, texto, sprites ni música.

## Revisión realizada

Se revisaron las 27 cuadrículas (18 filas × 120 tiles), destinos del grafo, apoyos para enemigos terrestres, proximidad de voladores a repisas alcanzables y anclajes de checkpoints, válvulas, faroles y puntos de aparición. Se corrigieron un volador alto de L14, objetos sobre agua de L15 y voladores demasiado altos en los secretos S2, S3 y S6; se actualizaron variantes para que enemigos nuevos aterricen en suelo. También se revisaron guardados antiguos, limpieza del aviso de cierre y sintaxis de módulos JavaScript. El co-op se documenta como experimental debido a que todavía no comparte autoridad de combate.
