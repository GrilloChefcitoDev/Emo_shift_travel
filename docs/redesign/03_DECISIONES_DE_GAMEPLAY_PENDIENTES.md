# 03 — Decisiones de Gameplay Pendientes de Aprobación

**Fecha:** 2026-12-19  
**Regla:** Ninguna de estas decisiones se implementará en código hasta que el autor las revise y confirme antes de iniciar el **Prompt 04 — Implementación del nuevo gameplay y estabilización del control**.

---

## Decisiones clave que requieren confirmación

### GP-01 — Disponibilidad de las 4 emociones durante la campaña *(Crítica)*
- **Problema confirmado (`[OBS-11]`):** el código actual bloquea emociones por `world` (`W1=Ira`, `W2=+Calma`, `W3=+Miedo`, `W4=+Alegría`), pero `L2` (W1) menciona doble salto, `L8` (W3) tiene 6 tiles de viento `^`, y `S1`/`S3` (desbloqueables tras `L6` en W2) tienen 42 y 7 plataformas `H` de Miedo. Además `checkEmotionUnlockOnLevelComplete()` tiene un bug que impide notificar el desbloqueo.
- **Opción A (Recomendada): Desbloqueo progresivo coherente con la campaña** (`W1=Ira`, `W2=+Calma`, `W3=+Miedo`, `W4=+Alegría`), corrigiendo la notificación de desbloqueo, ajustando el cartel de `L2` y asegurando que `S1`/`S3` solo requieran Miedo cuando ya esté disponible (o retrasando su ancla a `L7`). Refuerza el arco narrativo de aprendizaje paso a paso.
- **Opción B:** **Las 4 emociones desbloqueadas desde `L1`**, tal como asume `MANUAL_COMPLETO_DEL_JUEGO.md`, enseñando una a la vez por diseño de nivel sin candados en el HUD. Permite máxima libertad de exploración y combos desde el minuto 1.

---

### GP-02 — Direcciones permitidas del Dash de Ira *(Media)*
- **Contexto:** actualmente el dash soporta **4 direcciones cardinales** (`←`, `→`, `W` arriba, `S` abajo).
- **Opción A (Recomendada):** Mantener **4 direcciones cardinales** (con límite de 1 dash en aire + *dash buffer* de 4 frames), asegurando control preciso y predecible en teclado WASD/flechas sin romper las distancias de los 30 mapas actuales.
- **Opción B:** Habilitar **8 direcciones (incluyendo diagonales)** al estilo *Celeste*. Requiere recalibrar distancias de salto/dash para evitar saltarse secciones enteras de los niveles existentes.

---

### GP-03 — Bono de velocidad pasivo de Ira y límite de dash aéreo *(Media)*
- **Contexto:** hoy Ira corre `1.12×` más rápido que las otras tres emociones y puede repetir dash en aire mientras pase el cooldown.
- **Opción A (Recomendada):** Reducir el bono pasivo de Ira a **`1.06×`** (o `1.00×`) y limitar a **1 dash en aire** recargable en suelo/pared/resorte/vapor, evitando que Ira sea la emoción "por defecto" para todo.
- **Opción B:** Conservar el `1.12×` de velocidad pasiva y dash aéreo ilimitado por cooldown.

---

### GP-04 — Pinchos (`X`), regeneración de cristales (`Y`) y pantalla de Game Over *(Alta)*
- **Contexto:** hoy los pinchos `X` matan de 1 golpe (`dmg = 99`) incluso con 5 HP o Escudo; los cristales `Y` no se regeneran si fallas un salto; y `killPlayer()` revive en `400 ms` haciendo que `showGameOver()` (`1200 ms`) sea código muerto en la práctica.
- **Opción A (Recomendada):**
  1. Pinchos `X` y caídas quitan **1 HP** y reubican en `250 ms` al último suelo seguro (solo mueres y vuelves al checkpoint al llegar a `0 HP`).
  2. Cristales `Y` se **regeneran tras `4 s` (`240 ticks`)** para no crear bloqueos suaves (*softlocks*).
  3. **Respawn directo en checkpoint en `400 ms` sin pantalla de Game Over** (ritmo fluido tipo *Celeste*), eliminando el temporizador muerto de `1200 ms`.
- **Opción B:** Mantener pinchos como muerte instantánea al checkpoint y mostrar pantalla de Game Over explícita al perder toda la vida.

---

### GP-05 — Fragmentos `F`: ¿obligatorios para abrir la puerta `D` o coleccionables opcionales? *(Alta)*
- **Contradicción detectada en el propio proyecto:**
  - En el código (`07_player.js:763`) y en `MANUAL_COMPLETO_DEL_JUEGO.md:287`, la puerta `D` exige **100% de los fragmentos `F`** del nivel para abrirse.
  - En `CORE_LOOP_REUNION.md:18,58`, se indica que los fragmentos son **opcionales** para abrir la salida y que reunirlos todos desbloquea el recuerdo completo del nivel (coherente con `allFrags` en `15_level_manager.js:435`).
- **Opción A (Recomendada):** Mantener la puerta `D` abierta por defecto al llegar al final (salvo niveles de jefe, donde se abre al vencer al jefe) y hacer que **reunir todos los `F` desbloquee la versión completa del recuerdo + estrellas extra + logro `Coleccionista`**. Reduce frustración por *backtracking* forzoso y hace significativo el parámetro `allFrags` que ya existe en el código.
- **Opción B:** Mantener el comportamiento actual del código (todos los `F` son obligatorios para abrir `D`).

---

### GP-06 — Jefes: barra continua de HP, contrajuego emocional y rol del QTE *(Alta)*
- **Contexto:** hoy cada jefe reinicia su barra de HP en cada fase (`24 / 42 / 18 / 80` golpes totales) y dispara un QTE de `[E]` al pasar a la última fase de todos los jefes.
- **Opción A (Recomendada):**
  1. Pasar a **barra continua de HP por fases** (`Eco Menor 12`, `Guardián 16`, `Espejo Roto 12`, `La Voz Original 24`) con telegraphs claros (incluido aviso vertical para el rayo) y contrajuego emocional opcional en los 4 jefes.
  2. Reservar el **QTE de resonancia `[E]`** únicamente como momento clímax opcional (bonificación sin castigo letal) en **`L12 La Voz Original`**, para que no se repita mecánicamente en los 4 jefes.
- **Opción B:** Mantener barra continua y conservar el QTE opcional en los 4 jefes.

---

### GP-07 — Corrección de fallos técnicos de persistencia/publicación en Prompt 04 *(Técnica)*
- **Propuesta:** Aprovechar el inicio del Prompt 04 (estabilización del gameplay y su entorno de pruebas) para corregir los defectos técnicos confirmados directamente ligados al gameplay y guardado sin alterar diseño:
  - Extracción de `updateEnemies()`, `updateWorldValves()` y `updateBoss()` fuera de `updatePlayer()` (corrige velocidad `2×` en co-op).
  - Corrección de persistencia de `bestiaryData`, `loreFragmentsData`, `stats.endingsSeen` y `resetAllProgress()` (con migración segura de guardado, sin pérdida silenciosa).
  - Unificación de precios entre `UPGRADES` y `SHOP_ITEMS` y nombre visible **`CALMA`** en HUD/menú/inventario.
  - Script reproducible para generar `./build` desde la raíz (eliminando `BLK-01`).
- **Recomendación:** **Aprobar** su inclusión ordenada en Prompt 04 (o indicar si prefieres separar el script de `./build` fuera del Prompt 04).
