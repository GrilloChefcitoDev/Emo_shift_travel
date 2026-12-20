# BIBLIA DE JEFES — LOS 4 ENCUENTROS DE CAMPAÑA

**Fuente en código:** `js/10_boss.js`, `js/34_boss_intro_cinematics.js`, `js/35_boss_sprites.js`, `js/38_boss_animations.js`.

---

## 1. Estándar común de los cuatro jefes
- **Presentación narrativa:** cinemática introductoria dedicada (`startBossIntro`) con escena propia, título, subtítulo y diálogo saltable (una vez por partida).
- **Simulación estable:** actualizados exactamente una vez por tick fijo (`60 Hz`) fuera del bucle de jugadores, evitando doble simulación en Co-op local.
- **Anticipación y contrajuego:** cada fase combina telegrafía clara, ventanas de vulnerabilidad, ataques evitables con movimiento/emociones y cierre narrativo conectado con los interludios del hospital y decisiones.

---

## 2. Ficha de los cuatro jefes
| Nivel | Jefe (`bossType`) | Tema narrativo | Emoción eje | Dinámica de arena y contrajuego | Recompensa / efecto posterior |
|---|---|---|---|---|---|
| `L3` | **Eco Menor** (`menor`) | El silencio aprendido para no molestar en casa | **Ira** | Combina desplazamientos, ataques telegrafiados y aperturas para golpear con dash de Ira | Desbloquea Acto II (`L4`) + **Interludio Hospital #1** |
| `L6` | **Guardián del Silencio** (`guardian`) | Cargar responsabilidades injustas en soledad | **Calma + Ira** | Presión pesada en arena; exige mantener temple, esperar la apertura y contraatacar | Bifurcación `L15`/`L17` + **Interludio Hospital #2** + **Decisión Don Aurelio** + desbloquea `S1`/`S3` |
| `L9` | **Espejo Roto** (`espejo`) | La culpa inventada por el miedo tras el accidente | **Miedo** | Patrones rápidos y lectura espacial; Miedo ayuda a anticipar ataques y aprovechar plataformas | Bifurcación `L10`/`L13` + **Interludio Hospital #3** + **Decisión Lira** + desbloquea `S4`/`S5` |
| `L12` | **La Voz Original** (`final`) | La frontera entre quedarse en el umbral o volver a la vida | **Las 4 emociones** | Encuentro final multifase que exige combinar movilidad, defensa, revelación y ataque | Abre el **Umbral Final** (`openFinalThresholdDecision`) para elegir **Final A**, **Final B** o **Final C (Secreto)** |
