# 02 — Dirección de Mundo de EMO-SHIFT TRAVEL

**Fecha:** 2026-12-19  
**Propósito:** Establecer las reglas de identidad visual, atmosférica, espacial y ambiental de las regiones del Andén Cero para aplicarlas en el mapa de campaña (Prompt 05), el rediseño de escenarios y el pase de arte posterior.

---

## 1. Principio rector: lugares fantásticos autónomos, no estaciones repetidas

**El Andén Cero NO debe sentirse como una sucesión de estaciones ferroviarias idénticas con distinto tinte.**

- Cada región nace de una dimensión distinta de la memoria de Nara y debe sentirse como un **lugar fantástico autónomo** con arquitectura, materiales, clima y vida ambiental propios.
- Los motivos de **tránsito, espera, viaje, memoria o conexión** (un reloj parado, un tramo de riel absorbido por raíces, un letrero gastado, una maleta, un farol de andén, el tren lejano) actúan como **hilos sutiles de cohesión** que recuerdan que todas estas regiones forman parte del mismo mundo interior, nunca como plantilla repetitiva.

---

## 2. Reglas transversales de lenguaje visual

1. **Paleta mineral y mate (sin neón ni degradados):** todas las regiones usan colores sólidos y rampas pixel-art de 3 tonos en terreno (`base`, `mid`, `highlight`) y contornos oscuros nítidos.
2. **Separación estricta de planos (principio Hollow Knight + Celeste):**
   - **Fondo (3 capas parallax):** menor contraste, valores más apagados y sin detalles estridentes que compitan con plataformas.
   - **Plano jugable:** máximo contraste en bordes superiores de suelo (`1 px` de luz interior), elementos interactivos y silueta de Nara.
   - **Primer plano / atmósfera:** partículas sutiles y clima determinista que dan profundidad sin tapar peligros ni plataformas.
3. **La región manda en la identidad; la emoción modula el acento (principio GRIS adaptado):**
   - En `js/09_world_art.js` ya existe la base correcta (`WORLD_SCENE_PALETTE` + `WORLD_TILE_PAL` mezclados solo `~16–24%` con la emoción activa). La regla de diseño refuerza esto: **cambiar de emoción transforma la lectura interactiva, los acentos cromáticos y la respuesta del entorno, pero nunca borra de qué región se trata.**
4. **Legibilidad sin texto de elementos activos vs decorativos:** el arte decorativo (bancos, ventanas, vegetación pasiva, tren de fondo) debe diferenciarse claramente por silueta, capa y contraste de los bloques sólidos, peligros y mecanismos interactivos.

---

## 3. Marco de dirección por región (las 5 regiones del Andén Cero)

> **Nota sobre niveles y reorganización futura:** esta guía define la identidad de cada región a nivel de dirección de mundo. La agrupación exacta de `L19–L24` en el mapa de campaña y el rediseño físico de cada nivel se abordarán en el Prompt 05 y la fase de level design respectivamente.

### Región 1 — Andén Cero y Vías Olvidadas *(El umbral del barrio y el último tren)*
- **Niveles asociados actuales:** `L1`, `L2`, `L3` (Eco Menor).
- **Identidad arquitectónica:** marquesinas viejas de hierro remachado, viaductos de ladrillo nocturno, paradas de bus fundidas con andenes antiguos y casas de barrio en la silueta lejana.
- **Siluetas ambientales reconocibles:** relojes de estación, postes de farol cálido, arcos metálicos, silueta del tren cruzando por debajo de las vías y cableado urbano tranquilo.
- **Materiales y formas dominantes:** ladrillo terracota gastado, madera de durmientes, hierro oscuro y adoquín cuadrado con esquinas suavizadas.
- **Clima y atmósfera:** madrugada fresca de ciudad, neblina baja entre vías y motas de polvo iluminadas bajo los faroles.
- **Paleta y luz:** pizarra cálida y carbón (`#1b1719`–`#302326`), ladrillo/arcilla (`#5c4640`–`#928274`), acentos de farol ámbar/cobre (`#d89060`). Luz focalizada en faroles y ventanas lejanas.
- **Flora, fauna y criaturas:** hierba corta entre rieles, musgo en juntas, y criaturas de impulso/tránsito (**Brasita**, **Ratico**).
- **Sonido ambiental distintivo:** zumbido suave de farol, pasos sobre grava/madera y paso distante y acompasado de un tren nocturno.
- **Reglas de exploración:** tramos de lectura horizontal clara que introducen movimiento, saltos con ritmo, barreras rompibles (`B`) y resortes (`J`) con zonas seguras de práctica.
- **Narrativa ambiental propia:** maletas cerradas, boletos sin sellar, paradas de bus de infancia y la sensación de haber llegado a un lugar donde el reloj se detuvo.

---

### Región 2 — Aguas, Mareas y Depósitos *(La bóveda inundada del cuidado y el peso)*
- **Niveles asociados actuales:** `L4`, `L5`, `L6` (Guardián del Silencio), `L15` *(y afinidad temática con `L20` Sala de Espera)*.
- **Identidad arquitectónica:** cisternas abovedadas, acueductos subterráneos, muelles de piedra húmeda, tuberías de bronce/hierro con válvulas y pasarelas sobre canales calmos.
- **Siluetas ambientales reconocibles:** arcos de piedra reflejados en espejos de agua, depósitos cilíndricos, columnas de vapor, ventanas altas de hospital filtradas como claraboyas de lluvia.
- **Materiales y formas dominantes:** piedra caliza azulada, hormigón húmedo con musgo jade, metal cobrizo oxidado y superficies líquidas planas con ondas horizontales.
- **Clima y atmósfera:** lluvia fina constante en las bocas de bóveda, goteo rítmico y neblina de vapor tibio cerca de las calderas.
- **Paleta y luz:** azul petróleo y pizarra húmeda (`#142228`–`#20343a`), piedra verdosa y jade mate (`#465a5c`–`#8ea290`), reflejos pálidos de agua y vapor crema-azulado.
- **Flora, fauna y criaturas:** helechos, musgo colgante, hongos de humedad y criaturas de flujo/peso (**Gotita**, **Ferrus**).
- **Sonido ambiental distintivo:** eco suave de bóveda, goteo espaciado, murmullo de agua quieta y siseo grave al abrir válvulas de vapor.
- **Reglas de exploración:** alternancia deliberada entre ritmo lento/sostenido (caminar sobre agua `W`, caída lenta, columnas de vapor `V` con Ira→Calma) y pausas de observación.
- **Narrativa ambiental propia:** salas de espera convertidas en muelles silenciosos, tazas frías, cañerías que cargan demasiado caudal y la sensación física de sostener un peso sin hundirse.

---

### Región 3 — Archivos, Voltaje y Galerías de Espejos *(Lo no dicho y las versiones en conflicto)*
- **Niveles asociados actuales:** `L7`, `L8`, `L9` (Espejo Roto), `L13`, `L17`, `L18` *(y afinidad temática con `L21` La Llamada que Sí Llega)*.
- **Identidad arquitectónica:** salas de archivo verticales con estanterías monumentales, cabinas de control analógicas, galerías simétricas de cristal y marcos partidos suspendidos en la penumbra.
- **Siluetas ambientales reconocibles:** casetes gigantes o bobinas en segundo plano, paneles de relés, espejos altos agrietados, pasillos con puertas cerradas y teléfonos públicos silenciosos.
- **Materiales y formas dominantes:** piedra lavanda-pizarra, marcos metálicos geométricos, vidrio mate reflectante, tableros de madera oscura y papel de archivo.
- **Clima y atmósfera:** aire quieto y cargado de estática, destellos breves y contenidos en cables viejos (sin parpadeos agresivos) y polvo suspendido en haces diagonales.
- **Paleta y luz:** índigo grafito y ciruela apagado (`#191b26`–`#292a37`), piedra violácea grisácea (`#504858`–`#a8a0a8`), acentos de lavanda mineral y cobre tenue.
- **Flora, fauna y criaturas:** flora casi ausente (hiedra seca en grietas de archivo); criaturas de señal, alerta y eco (**Voltio**, **Hueso**, **Farolín**).
- **Sonido ambiental distintivo:** zumbido eléctrico bajo, chasquido mecánico de cinta magnética, tic-tac amortiguado y ecos breves en pasillos cerrados.
- **Reglas de exploración:** puzles de revelación (`H` con Miedo), lectura de trayectorias con cristales frágiles (`Y`), compuertas (`G`/`O`), interruptores (`Z`) y lectura espacial de plataformas ocultas que premian la atención antes que la prisa.
- **Narrativa ambiental propia:** notas a medio escribir, mensajes sin responder, puertas entreabiertas, calendarios saturados y espejos que devuelven versiones parciales.

---

### Región 4 — Alturas, Brisa y Jardines de Vuelta *(Respiro, azoteas y memoria luminosa)*
- **Niveles asociados actuales:** `L10`, `L16`, `L11`, `L14`, `L19`, `L22`, `L23`, `L12` *(La Voz Original como clímax arquitectónico elevado)*.
- **Identidad arquitectónica:** azoteas escalonadas con tendederos y macetas, invernaderos abiertos al cielo, patios entre edificios unidos por puentes ligeros y terrazas altas expuestas al viento.
- **Siluetas ambientales reconocibles:** barandillas de azotea, pérgolas cubiertas de enredaderas, veletas, molinos pequeños de papel o metal, nubes en bandas pixeladas y horizonte abierto.
- **Materiales y formas dominantes:** piedra cálida arenisca, madera clara desgastada por el aire, ladrillo ocre y cerámica de macetas.
- **Clima y atmósfera:** aire amplio y vivo, corrientes ascendentes visibles por hojas y polen que suben en vertical, cielo que pasa de tarde nublada a cumbre ventosa antes del amanecer.
- **Paleta y luz:** tierra cálida y oliva apagado (`#24231f`–`#35342a`), piedra ocre (`#605246`–`#b6a284`), vegetación verde musgo/salvia (`#768260`–`#9ea078`) y luz natural difusa de atardecer/viento.
- **Flora, fauna y criaturas:** flores que reaccionan al paso de Nara, arbustos de patio, árboles pequeños de mandarina en silueta y criaturas aéreas/orgánicas (**Pétalo**, **Farolín**, combinaciones con **Voltio**).
- **Sonido ambiental distintivo:** brisa abierta entre cables y hojas, crujido suave de madera y campanas o toldos movidos por el viento.
- **Reglas de exploración:** verticalidad generosa y fluidez aérea: doble salto (Alegría), corrientes ascendentes (`^`), cadenas de resortes (`J`), saltos encadenados entre terrazas y rutas altas opcionales con recompensa narrativa (`R`).
- **Narrativa ambiental propia:** juegos en azotea, patios cotidianos donde sí hubo risa, cintas al viento y espacio para respirar antes de afrontar **La Voz Original**.

---

### Región 5 — Raíces del Prisma y Umbrales Profundos *(Memoria decantada, amanecer y secretos)*
- **Niveles asociados actuales:** `L24` (Andén de la Mañana) y los umbrales secretos profundos (`S5` Raíces del Prisma, `S6` Hoyo Negro; además de los recuerdos contenidos en `S1–S4`).
- **Identidad arquitectónica:** espacios liminales donde la arquitectura de estación y hogar se entrelaza con raíces monumentales, prismas minerales mates y andenes abiertos hacia una luz de mañana serena.
- **Siluetas ambientales reconocibles:** raíces que abrazan viejas tuberías y rieles, columnas prismáticas facetadas (sin brillo neón), ventanales altos con primera claridad y siluetas vacías que invitan a la pausa.
- **Materiales y formas dominantes:** basalto azulado oscuro, madera de raíz orgánica, piedra clara pulida y fragmentos minerales traslúcidos de color contenido.
- **Clima y atmósfera:** silencio hondo y limpio; motas ascendentes muy lentas o gotas que bajan siguiendo raíces como un mapa.
- **Paleta y luz:** azul noche sereno a claridad de alba (`#191d29`–`#28303c`), piedra gris azulada clara (`#848a94`–`#a6a8ac`), acentos de marfil cálido, lavanda suave y salvia.
- **Flora, fauna y criaturas:** raíces vivas, flores pálidas aisladas y ecos antiguos (**Eco fantasma**, encuentros combinados en los desafíos secretos).
- **Sonido ambiental distintivo:** resonancia sutil, aire quieto, notas sostenidas y espacio para el silencio.
- **Reglas de exploración:** integración madura de las cuatro emociones (encadenamientos opcionales, pruebas de dominio justo en secretos y caminos despejados de reflexión en el umbral del amanecer).
- **Narrativa ambiental propia:** la certeza de que la memoria ya no es un laberinto enemigo; los recuerdos difíciles y los luminosos coexisten en el mismo terreno, y detenerse (`S6`) también es una elección válida.

---

## 4. Espacios secretos (`S1–S6`): regla de identidad diferenciada
Los seis niveles secretos no deben reutilizar sin más el aspecto del nivel del que cuelgan:
- Cada secreto hereda un rasgo reconocible de su ancla, pero lo desplaza hacia un **registro más íntimo o minimalista** (menos ruido visual, arquitectura más desnuda, silencio más presente, presencia del Eco fantasma cuando corresponde), comunicando de inmediato que Nara salió de la ruta habitual hacia un recuerdo personal o un reto opcional.
