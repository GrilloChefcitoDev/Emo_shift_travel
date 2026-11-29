# PROMPT HISTÓRICO — Reconstruir EMO-SHIFT TRAVEL v13.0 en Unity 2D

> **Estado:** referencia de conversión anterior, conservada para archivo. No refleja v13.3 en historia, UI, L19 ni Espejo Roto. Para el estado actual consulta `docs/COMO_FUNCIONA_EL_JUEGO.md`, `docs/GUION_HISTORIA_COMPLETA.md` y `docs/ACTUALIZACION_v13.3.md` antes de usar este prompt.

> Copia este documento completo como prompt para una IA (o úsalo como
> especificación de equipo) para reconstruir el juego en **Unity 2D**
> con todo el contenido de la versión HTML v12.9 "Voces que vuelven".
> Está escrito para ser autónomo: no necesita contexto previo.

---

Eres un desarrollador senior de Unity 2D. Reconstruye **EMO-SHIFT TRAVEL**,
un plataformero de puzles donde el jugador cambia de emoción en tiempo real
y cada emoción cambia la física y las reglas del mundo. Entrega un proyecto
Unity (2022.3 LTS o superior, URP o 2D renderer por defecto) con la
estructura descrita abajo. El juego debe ser 100 % jugable con teclado.

## 1. Identidad y tono

- Título: EMO-SHIFT TRAVEL — Viaje de Recuerdos. Estación de tren surrealista.
- Nara, joven con chaqueta azul marino, bufanda roja con franjas amarillas,
  falda esmeralda y botas marrones, busca la voz de su hermano en una cinta
  rota recorriendo el "Andén Cero".
- Paleta visual: azul tinta, cobre apagado `#bd8067`, lavanda ceniza `#85889c`, jade gris `#63877f` y marfil cálido. Mantén saturación controlada, fondos profundos y cero neón. Separa el color de escena de la paleta de Nara.
- Referencias: Celeste (game feel), Gris (emociones = paletas), Animal Well
  (secretos), SANABI (ganchos de historia).

## 2. Mecánica central: emociones

Cuatro estados intercambiables con las teclas 1-4 (reasignables). Cada uno
modifica la física y el color del mundo (lerp de paleta en 0.5 s):

| Emoción | Nombre | Cambia | Uso en puzzles |
|---|---|---|---|
| Ira | IRA · BRASA | +12 % velocidad, habilita DASH (Shift, 9.8 px/f, cooldown 26 f) | Romper barreras B, golpear jefes/criaturas, calentar válvulas V |
| Calma | CALMA · MAREA | caída lenta (1.7 px/f), camina sobre agua W | Cruzar lagos, flotar en columnas de vapor |
| Miedo | MIEDO · VOLTAJE | plataformas ocultas H se vuelven sólidas, pared desliza | Puentes invisibles, wall-jump |
| Alegría | ALEGRÍA · BRISA | doble salto (-9.8 px/f), corrientes ^ te elevan | Ascensores de viento, huecos amplios |

**Resonancia Emocional**: combinar emociones en secuencia. Ejemplo: calentar
una válvula (dash de Ira sobre V) crea 5 tiles de vapor sobre ella durante
4 s; flotar en el vapor con Calma sube al jugador.

## 3. Física del jugador (valores exactos)

Tile = 28 px. Hitbox 18×26 (agachado 18×16). Constantes (unidades px/frame
a 60 fps, usar Fixed timestep 0.0167):

```
gravedad 0.55 · caída máx 11 · aceleración 0.7 · velocidad máx 3.8
fricción suelo 0.78 · aire 0.94
salto -10.8 · corte de salto ×0.45 (SOLO saltos iniciados por el jugador)
coyote 7 f · buffer 8 f
wall-slide 2.2 · wall-jump ±6.8 / -10.2 · lock 8 f
dash 9.8 · duración 10 f · cooldown 26 f
doble salto -9.8 · caída lenta Calma 1.7
RESORTE: -13.5 con noCut 34 f (el impulso NUNCA se recorta) — regla crítica
viento (^, con Alegría): vy = -7 mientras se solapa
vapor: vy = -6.2 mientras se solapa
```

Reglas de diseño de niveles: salto ≈ 3.7 tiles alto / 5 ancho; doble salto
+3; resorte ≈ 6. **Todo nivel se valida con un solver**: desde el spawn P se
deben alcanzar la puerta D y TODOS los fragmentos F.

## 4. Personaje: Nara (animaciones y personalización)

- Sprite base 40×36, pivote en los pies (baseline y=34), vista lateral.
- **11 animaciones**: idle (4 f, 6 fps), run (8 f, 12 fps), jump (3 f),
  fall (3 f), dash (3 f), hurt (2 f), crouch (2 f), wall (2 f), lookup (1 f),
  interact (2 f, escucha la cinta), victory (2 f, celebra) — cada una con
  volteo east/west (o Animator con flipX).
- Animaciones de historia: usa interact/lookup/run/victory en la intro y
  cinemáticas (ver §10).
- **Personalización por recoloreo de zonas** (SpriteRenderer + paleta o
  shader swap): ropa de Nara se tiñe con la emoción activa POR DEFECTO;
  si equipa un atuendo, esa prenda mantiene su color. Zonas: chaqueta C,
  falda K, leggings P, botas B, bufanda F+franja Y, pelo H.
  - 8 atuendos: Reactiva (por emoción), Abrigo largo, Chaqueta corta,
    Chaleco vintage, Buzo del andén, Vestido baya, Uniforme de estación,
    Noche estrellada.
  - 7 bufandas: Reactiva, Roja, Azul, Verde, Dorada, Púrpura, Nieve.
  - 6 gorros: ninguno, Gorra, Gorro de lana, Flor, Corona, Aureola.
  - Se compran con puntos de memoria (◆) o se desbloquean cada 10 fragmentos.
  - SIN bordados ni capas ajenas: solo recoloreo de la ropa actual + gorros.

## 5. Niveles (27 mapas definidos)

La selección visual usa `LEVEL_SELECT_ORDER`; la progresión jugable usa el
grafo `LEVEL_NEXT` y los campos `next`. No deducir destinos del orden de
declaración de niveles. Niveles sin ruta explícita terminan su rama. L6 abre
L15 o L17→L18 y ambas rutas convergen en L7; L10 abre L11 o L16; L11 abre
L12, L14 o L19, y L19→L20→L21→L12. Mantener los 6 secretos y sus
condiciones de desbloqueo.

L19 debe conservar tramos de plataformas seguros, huecos cortos con repisas
de aterrizaje, tres checkpoints y una barrera central que enseñe dash. Los seis
fragmentos deben estar a una altura alcanzable con salto normal; H solo abre
un desvío opcional.

Tilemap por nivel, tiles de 28 px (escala 1 unidad = 28 px recomendado).
Chars → tiles: `#` suelo · `B` barrera rompible (dash) · `H` oculta (Miedo)
· `Y` cristal frágil (45 f pisado) · `G` compuerta (abre con botón O) ·
`J` resorte · `O` botón · `Z` interruptor de emoción · `W` agua ·
`^` viento · `V` válvula · `X` pinchos (muerte) · `F` fragmento ·
`C` checkpoint · `E` spawn de criatura · `T` farol guía · `P` spawn ·
`D` puerta de salida (requiere TODOS los F).

Mapas (120×18): L1 Andén Cero (tutorial) · L2 Vías Olvidadas (resortes) ·
L3 **Eco Menor** (jefe) · L4 Estación Marea (agua+válvula) · L5 Cavernas
Reflectantes · L6 **Guardián del Silencio** (jefe) · L15 Depósito de Agua ·
L7 Voltaje Nocturno (ocultas H) · L8 Pasillo Inverso (mezcla + viento) ·
L9 **Espejo Roto** (jefe) · L10 Brisa Alta · L16 Jardines Colgantes ·
L11 Cumbre Tormentosa · L12 **La Voz Original** (jefe final) · L13/L14
rutas alternativas (se desbloquean como bifurcación tras L9/L11) ·
L17 Cámaras de Control · L18 Pasillo de los No Dicho · L19 Precipicio de Errores ·
L20 Sala de Espera · L21 La Llamada que Sí Llega ·
S1 Habitación 0 (secreto: 6 niveles) · S2 Vacío Eterno (secreto: campaña) ·
S3 Andén Negativo (secreto: vencer Guardián) · S4 La Última Cinta
(secreto: vencer Espejo Roto).

## 6. Elementos interactivos del suelo

- **Resorte J**: al pisarlo vy=-13.5 + noCut 34 f + recarga doble salto +
  partículas + squash&stretch. (Corregido: el impulso externo nunca se
  recorta con el corte de salto variable.)
- **Botón O** (pulsable, pulso rojo visible): abre TODAS las compuertas G
  del nivel para siempre (barras metálicas → marco vacío con luz verde).
- **Cristal Y**: cruje a los 16/32 f y se rompe a los 45 f pisado (3 sprites
  de agrietado), se recarga al reiniciar nivel.
- **Interruptor Z**: rota a la siguiente emoción al pisarlo.
- **Válvula V**: dash de Ira sobre ella → 4 s caliente → columna de vapor
  mientras Calma esté activa; el impulso acumulado se limita a seis tiles.
- **Checkpoint C**: farol apagado → encendido con halo; guarda respawn.
- **Puerta D**: cerrada (cerradura dorada) → haz de luz al completar →
  secuencia: Nara camina sola, celebra (victory), hojas corredizas se abren
  en 4 frames, es absorbida (escala → 0) y fundido a resumen de nivel.
  NUNCA dejar el juego congelado durante la transición.

## 7. Criaturas (8 especies, IA simple)

Patrulla senoidal (ground: pegada al suelo, gira en los extremos; fly:
balanceo vertical). Daño por contacto; mueren al ser dasheadas con Ira.

| Especie | Modo | Velocidad | Tamaño dibujo |
|---|---|---|---|
| Brasita | suelo | 1.25× | 30 px (rápida, fuego) |
| Ratico | suelo | 1.15× | 24 px (rata del andén) |
| Gotita | suelo | 0.70× | 27 px (lenta, agua) |
| Ferrus | suelo | 0.50× | 27 px (acorazada, metal) |
| Voltio | vuelo | 1.35× | 30 px (chispa eléctrica) |
| Pétalo | vuelo | 0.95× | 30 px (flotante, naturaleza) |
| Hueso | vuelo | 0.90× | 30 px (cráneo errante) |
| Farolín | suelo | 0.85× | 36 px (criatura baja de musgo con luz cálida; reemplaza al antiguo Vigía) |

Reparto por mundo: Ira→Brasita/Ratico · Calma→Gotita/Pétalo ·
Miedo→Voltio/Hueso · Alegría→Pétalo · Secretos→Eco fantasma (espectro
translúcido con ojos que siguen al jugador).

Los enemigos terrestres apoyan los pies sobre suelo o plataformas sólidas.
Los voladores se ubican dentro del alcance normal de salto y conservan su
balanceo corto.

## 8. Jefes (4, mecánicas ÚNICAS e intransferibles)

Golpeables SOLO con dash de Ira; ventana de castigo tras cada ataque;
barra de vida arriba; cambio de fase = nueva emoción + táctica.

1. **Eco Menor (L3, 8 HP, 3 fases)** — DISPAROS: fase 1 triple dirigido
   (proyectil con gravedad 0.22), fase 2 ráfaga radial de 8, fase 3 rayos
   celestes sobre el jugador + 2 dirigidos.
2. **Guardián del Silencio (L6, 14 HP, 3 fases)** — NUNCA dispara: sismo
   (se sitúa sobre ti 34 f con INDICADOR de círculo rojo en el suelo, cae,
   2 ondas de choque por el suelo que se saltan), embestida horizontal
   (telegrafía 26 f), pilares de silencio (fase 3: destructibles con dash,
   emiten anillos expandibles).
3. **Espejo Roto (L9, 8 HP por fase, 3 fases)** — alterna un clon cercano que
   anuncia su embestida y un cambio de flanco dentro del alcance de dash. Evitar
   destinos aleatorios fuera de cámara; tras el cambio queda una recuperación
   vulnerable. La fase invisible se limita al fundido breve de 18 frames.
4. **La Voz Original (L12, 20 HP, 4 fases)** — MEZCLA de los 3: fase 1
   disparos, fase 2 sismo, fase 3 clones/TP, fase 4 todo intercalado + 4
   orbes de emoción en órbita.

## 9. Tren, guía y mundo

- **Tren independiente**: 3 vagones de 108×38 px cruzando el nivel a
  velocidad CONSTANTE (2.8 px/f, loop infinito) por rieles bajo el suelo
  principal, dibujado DETRÁS de los tiles. NUNCA retrocede ni depende del
  jugador; humo en la chimenea.
- **Faroles-guía T**: al acercarse muestran un PANEL GRANDE con el título
  de la mecánica y 2-3 líneas (fragmentos, resortes, compuertas, válvulas).
  Es la guía principal: nada de cajas pequeñas fáciles de perder.
- Props por emoción (decoración no colisionable): barriles/señales/engranajes
  (Ira), bancos/plantas (Calma), máquinas expendedoras, carteles.

## 10. Historia, intro y finales

La escena narrativa de cierre asociada a un nivel se reproduce siempre al
completarlo y vuelve a mostrarse al repetirlo, aunque ya se hubiera registrado
el recuerdo. Mantener el requisito de fragmentos que abre la salida; registrar
el recuerdo es un estado separado de la escena. Se puede saltar con
Espacio/Enter/Esc. Las cinemáticas de jefe usan sus sprites correspondientes,
no placeholders circulares.

La trama trata una separación familiar reconocible: cuidados de una madre
enferma, dinero, turnos largos, cansancio, partidos perdidos, mensajes de voz y
llamadas aplazadas. Ambos hermanos hacen suposiciones, ocultan cuánto les cuesta
la situación y tienen responsabilidad en la ruptura y posibilidad de reparar.
Mantener el tono empático, sin simplificar el conflicto en una sola causa.

**Restricción de arte:** conservar exactamente el modelo, sprite, animaciones,
ropa base y comportamiento de Nara. Las mejoras visuales se aplican a fondos,
criaturas, jefes, props y cinemáticas.

- **Intro (13 beats)** con viñetas animadas: Nara idle (años de silencio) →
  interact con la cinta → lookup (aparece el Andén Cero) → run (viaje) →
  victory ("Estoy lista"). Avanza con Espacio/Enter; botón SALTAR.
- **Diálogos por nivel** con retratos (Nara con su sprite real; ??? como
  silueta; el HERMANO como Nara en azul con aura fría; los jefes con su
  silueta) y tips de mecánica al empezar.
- **3 finales** tras L12: A "Reencuentro" (ruta principal), B "El Andén
  Olvidado" (≥1 ruta o secreto), C "Resonancia Perfecta" (2 rutas + S1).
  Ver los 3 = logro "Finales".

## 11. Audio

9 pistas MP3 (incluidas en el proyecto, 44.1 kHz, loop): menu (tema de
menú), ira/calma/miedo/alegria (un tema por emoción para niveles),
secreto, boss (jefes 1-3), finalboss, ending. AudioMixer con buses
Música/Efectos y crossfade de 0.8 s (dos AudioSources alternos). Los SFX
(salto, dash, moneda, herida, jefe, puerta, vapor, resonancia, logro) se
sintetizan o se toman de un pack libre. La música empieza tras el primer
input (política de autoplay/asset). Mapeo: nivel secreto>secreto, jefe>
boss/finalboss, resto>emoción del nivel, menú>menu.

## 12. UI, metajuego y guardado

- Pantallas: Menú principal (logo de color sólido, 4 tarjetas de emoción, 8
  botones), Historia, Dificultad (FÁCIL 5 HP / NORMAL 3 / DIFÍCIL 2 con
  velocidad de enemigos ×0.7/×1.0/×1.3), **Selección de niveles agrupada
  por mundos** con badges (jefe rojo, secreto dorado, chip RUTA), Pausa,
  Game Over, Resumen de nivel (fragmentos/muertes/tiempo), Personalización
  con vista previa animada 3D→2D del look, Logros (27), Mejoras (6:
  alcance de dash, doble salto extra, caída lenta, radio de reveal, +HP,
  cooldown), Controles reasignables, Opciones, Co-op local (P2: flechas +
  Enter + Ctrl, look alternativo), Créditos.
- HUD: 4 slots de emoción con cooldown de dash, vida en pips, contador de
  fragmentos 0/total, nombre del nivel, pista de controles, toasts y
  subtítulos.
- **27 logros** incluyendo: primer fragmento/nivel/jefe, sin morir, 30 bajas
  con dash, 10 resortes, 5 botones, 15 cristales, 100 fragmentos, todas las
  rutas, los 6 secretos, los 4 jefes, jefe sin daño, speedrun (<90 s),
  los 3 finales, perfeccionista (mejoras al máximo).
- Guardado: JSON en persistentDataPath (nivel actual, desbloqueados,
  completados, puntos, mejoras, logros, look, opciones, finales vistos,
  estadísticas). Migración de guardados antiguos si cambia el formato.
- Economía: fragmento = 5 ◆, nivel = 30 ◆; prendas 30-400 ◆; mejoras 40-150 ◆.

## 13. Arquitectura C# recomendada

```
Assets/
├── Scenes/  (Boot, MainMenu, Game, [1 escena por nivel o 1 escena + datos])
├── Scripts/
│   ├── Core/      GameManager (máquina de estados: Menu/Story/Cinematic/
│   │              Playing/Paused/Exit/GameOver/Victory), SaveSystem, EventBus
│   ├── Player/    PlayerController (Rigidbody2D cinemático o custom),
│   │              EmotionState, PlayerAnimator, CustomizationApplier
│   ├── World/     TileRules (B/H/Y/G/J/O/Z/W/^/V/X), LevelLoader (parse ASCII),
│   │              TrainConductor, GuideLamp, ExitDoor (corutina animada)
│   ├── Enemies/   CreatureBase + 7 subclases (patrulla/vuelo)
│   ├── Bosses/    BossBase + Menor/Guardian/Espejo/Voz (State machine)
│   ├── Audio/     MusicCrossfade, SfxSynth
│   └── UI/        ScreenRouter, LevelSelectGrid, WardrobeUI, Toasts
├── Art/     (sprites de Nara por carpeta de animación, tiles, criaturas, jefes)
├── Audio/   (9 MP3 + SFX)
└── Data/    (ScriptableObjects: EmotionDef, LevelDef, OutfitDef, BossDef)
```

Principios: física en FixedUpdate; recoloreo por MaterialPropertyBlock; el
nivel se carga desde el mismo formato ASCII de la versión HTML (120×18);
CADA módulo/clase comentado en español explicando qué hace y cómo ajustarlo.

## 14. Plan de hitos

1. **Movimiento + 1 nivel** (física exacta de §3, tilemap, cámara, muerte).
2. **Emociones** (4 estados + dash + agua + viento + válvula + resorte noCut).
3. **Nara completa** (11 animaciones, guardarropa y recoloreo de pelo por emoción; mantener su modelo, hitbox, controles y animaciones; sin sombra de contacto bajo el personaje).
4. **Niveles 1-16 + rutas** con solver de validación automática.
5. **Jefes 1-4** con sus mecánicas exclusivas.
6. **Secretos + finales + logros + mejoras + guardarropa**.
7. **Audio + menús + paleta azul tinta y cobre apagado + pulido** (squash&stretch,
   partículas, screenshake configurable, toasts).
8. **QA**: 0 errores, 60 FPS, 27/27 niveles accesibles y completables, resorte/puerta/
   música verificados.

## 15. Criterios de aceptación

- [ ] Los 27 mapas están accesibles por las condiciones correctas; el orden del menú no cambia el grafo.
- [ ] Cada nivel muestra su cierre narrativo al completarlo, incluso en repeticiones.
- [ ] Nara conserva sin cambios su modelo, sprites y animaciones.
- [ ] El resorte lanza ~6 tiles aunque no se mantenga el salto.
- [ ] La puerta anima walk→victory→apertura→absorción sin congelarse.
- [ ] Los 4 jefes tienen mecánicas distintas y el final mezcla las 3.
- [ ] La ropa reacciona a la emoción y la personalización recolorea la ropa
      actual (sin bordados) + gorros discretos.
- [ ] Suena el tema correcto por contexto con crossfade.
- [ ] El menú combina azul tinta, cobre apagado, lavanda ceniza, jade gris y marfil; la selección de niveles
      está agrupada por mundos.
- [ ] La intro muestra las animaciones de historia de Nara.

## Nota de actualización · v12.9

Este bloque documenta la versión 12.9. Para el estado actual, consultar `docs/ACTUALIZACION_v13.0.md`, el [guion completo](GUION_HISTORIA_COMPLETA.md) y [referencias de arte](REFERENCIAS_Y_ARTE.md). Integra los PNG de jefes por estado; no reproduzcas los GIF fuente. Los colores son sólidos, sin neón ni degradados. L2/L15 usan carteles interactivos. L19 conduce al epílogo L20–L21 y luego al cierre. El vapor de caldera tiene un límite de seis tiles. Espejo Roto solo recibe daño durante recuperaciones visibles. El lobby online usa relay WebSocket; sincroniza avatares, no el estado de combate. El diálogo sensible se escribe con escucha y apoyo práctico, sin diagnosticar personajes ni presentar el juego como tratamiento. Mantén el guion narrativo separado de especificaciones mecánicas.


## Nota de actualización · v13.0

Usa las secuencias terrestres de `assets/enemies/ground_v13/` para Brasita, Gotita, Ferrus, Ratico y Farolín. Mantén intactos los PNG y el comportamiento de Voltio, Pétalo y Hueso. Las cinemáticas usan planos anchos animados con objetos que explican la historia y poses ligadas al diálogo. Conserva controles, hitboxes, IA, físicas y modelo del personaje principal; sigue usando colores planos mate sin neón ni degradados.

