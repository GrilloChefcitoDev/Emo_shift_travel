# MECÁNICAS DE MOVIMIENTO Y EMOCIONES — EMO-SHIFT TRAVEL

**Fuente en código:** `js/01_config.js`, `js/07_player.js`, `js/08_tiles.js`, `js/40_game_feel.js`.  
**Simulación:** paso fijo `FIXED_DT = 1/60 s` (`js/19_game_loop.js`), independiente de la tasa de refresco del monitor.

---

## 1. Parámetros base de movimiento (verificados)
- **Coyote time:** ventana generosa al salir de un borde (`coyoteTimer`), ampliable mediante el deslizador de accesibilidad `Asistencia salto` (`0–100%`).
- **Jump buffer:** almacena la pulsación de salto antes de tocar el suelo (`jumpBufferTimer`).
- **Salto variable:** soltar el botón de salto recorta la velocidad vertical ascendente para saltos cortos precisos.
- **Dash direccional (`SHIFT` / reasignable):** impulso controlado con estela, invulnerabilidad breve durante ataque ofensivo de Ira y recarga en suelo, resortes o rebotes con Alegría.
- **Agacharse (`S` / abajo):** reduce hitbox vertical y ajusta anclaje de accesorios.
- **Recuperación tras daño:** `invulnTimer` temporal con parpadeo legible y retroceso justo; al perder toda la vida se reaparece en el último checkpoint `'C'` o inicio del nivel.

---

## 2. Matriz de las cuatro emociones
| Emoción | Tecla | Desbloqueo | Habilidad principal | Interacciones ambientales | Contrajuego en combate / jefes | Limitación / equilibrio |
|---|---|---|---|---|---|---|
| **IRA** (Brasa) | `1` | Inicio (`L1`) | Dash ofensivo potente | Rompe barreras frágiles `BB`; calienta válvulas `V` | Daño directo a enemigos, corta proyectiles de `centella`, rompe vulnerabilidad de jefes y golpea a `centinela` | Menor control en caída/agua; escudo frontal de `ferrus` la bloquea si no se enfría o flanquea |
| **CALMA** (Marea) | `2` | Tras Acto I (`L4` / `S1`/`S3`) | Flotación sobre agua y caída amortiguada | Flota sobre agua `W`; asciende en chorros de vapor de válvulas calientes | Enfría y desactiva el escudo frontal de `ferrus`; frena la agresión de `brasita` | Menos ofensiva directa; requiere combinar con Ira para generar vapor |
| **MIEDO** (Voltaje) | `3` | Acto III (`L7`) | Percepción y revelación | Hace sólidas y visibles las plataformas ocultas `H` | Desorienta y detiene picados aéreos de `hueso` y `voltio`; revela zonas de peligro | Sin dash destructivo ni doble salto |
| **ALEGRÍA** (Brisa) | `4` | Acto IV (`L10`) | Doble salto y ligereza | Aprovecha corrientes ascendentes y maximiza resortes `J` | Rebote potenciado sobre `farolin` que además recarga el dash aéreo | Requiere buena lectura de aterrizaje en zonas de pinchos |

---

## 3. Combinaciones destacadas
1. **Ira → Calma (Vapor ascendente):** activar la válvula con dash de Ira y cambiar a Calma para elevarse en el vapor (`L5`, `L15`, `S5`).
2. **Calma → Ira (Ruptura de escudo):** acercarse con Calma para neutralizar el blindaje de `ferrus`, luego rematar con Ira o salto.
3. **Alegría → Ira (Cadena aérea):** rebotar sobre un `farolin` con Alegría para recargar el dash aéreo y atravesar una barrera `BB` o golpear a `centella` con Ira.
4. **Miedo → Alegría (Plataformas fantasma):** revelar `H` con Miedo para aterrizar y saltar de nuevo hacia corrientes con Alegría.
