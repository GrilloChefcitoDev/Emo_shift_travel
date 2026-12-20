# EMO-SHIFT TRAVEL — Grafo Verificado de Progresión (Prompt 05)

**Fuente de verdad en código:** [js/05_levels.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/05_levels.js) (`LEVELS`, `LEVEL_NEXT`, `LEVEL_SELECT_ORDER`) y [js/15_level_manager.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/15_level_manager.js) (`completeLevel`, `openTravelRoute`, `refreshSecretRouteUnlocks`, `SECRET_ROUTE_STOPS`).  
**Regla invariante:** el orden visual del mapa **nunca** desbloquea niveles; toda transición y desbloqueo se rige exclusivamente por `LEVELS[k].next` (si es propiedad propia), con respaldo en `LEVEL_NEXT[k]` y validación en `Game.unlockedLevels`.

---

## 1. Los 24 mapas de campaña y rutas

| Tramo visual | ID | Nombre | `world` (código) | Emoción | Tipo | Salida real (`next` / `LEVEL_NEXT`) | Reliquia |
|---|---|---|---|---|---|---|---|
| **I · Andén** | `L1` | Andén Cero | 1 | Ira | Principal | `L2` | Cinta de casete |
| **I · Andén** | `L2` | Vías Olvidadas | 1 | Ira | Principal | `L3` | Foto de la estación |
| **I · Andén** | `L3` | Eco Menor | 1 | Ira | **Jefe** | `L4` | Cuchara de madera |
| **II · Marea** | `L4` | Estación Marea | 2 | Calma | Principal | `L5` | Paraguas azul |
| **II · Marea** | `L5` | Cavernas Reflectantes | 2 | Calma | Principal | `L6` | Cuarzo del lecho del río |
| **II · Marea** | `L6` | Guardián del Silencio | 2 | Ira | **Jefe · Bifurcación** | `["L15", "L17"]` | Corbata suelta |
| **II · Marea** | `L15` | Depósito de Agua | 2 | Calma | Principal | `L7` | Llave oxidada |
| **II · Marea** | `L17` | Cámaras de Control | 3 | Ira | Ruta alterna | `L18` | — |
| **II · Marea** | `L18` | Pasillo de lo No Dicho | 3 | Miedo | Ruta alterna | `L7` | — |
| **III · Espejos** | `L7` | Voltaje Nocturno | 3 | Miedo | Principal (Convergencia) | `L8` | Audífono roto |
| **III · Espejos** | `L8` | Pasillo Inverso | 3 | Ira | Principal | `L9` | Mapa del metro anotado |
| **III · Espejos** | `L9` | Espejo Roto | 3 | Miedo | **Jefe · Bifurcación** | `["L10", "L13"]` | Fragmento de espejo |
| **III · Espejos** | `L13` | Estación Espejo | 3 | Miedo | Ruta alterna | `L10` | Tarjeta de acceso |
| **IV · Cumbre** | `L10` | Brisa Alta | 4 | Alegría | Principal (Conv. · Bif.) | `["L11", "L16"]` | Tarjeta de embarque |
| **IV · Cumbre** | `L16` | Jardín de Vuelta | 4 | Alegría | Principal (Desvío) | `L11` | Semilla de girasol |
| **IV · Cumbre** | `L11` | Cumbre Tormentosa | 4 | Alegría | Principal (Conv. · 3 vías) | `["L12", "L14", "L19"]` | Bufanda a rayas |
| **IV · Cumbre** | `L14` | Vía del Cielo | 4 | Alegría | Ruta alterna | `L12` | Prismáticos de plástico |
| **V · Cierre** | `L19` | Descenso de lo Pendiente | 4 | Ira | Principal (Extendida) | `L20` | — |
| **V · Cierre** | `L20` | Sala de Espera | 2 | Calma | Principal (Extendida) | `L21` | — |
| **V · Cierre** | `L21` | La Llamada que Sí Llega | 3 | Miedo | Principal (Bifurcación) | `["L22", "L23"]` | — |
| **V · Cierre** | `L22` | Archivo de las Voces | 4 | Calma | Ruta alterna | `L24` | Tiquete de ida y vuelta |
| **V · Cierre** | `L23` | Patio entre Estaciones | 4 | Alegría | Ruta alterna | `L24` | Cometa de papel |
| **V · Cierre** | `L24` | Andén de la Mañana | 5 | Miedo | Principal (Convergencia) | `L12` | Pulsera de hilo |
| **V · Cierre** | `L12` | La Voz Original | 4 | Ira | **Jefe Final (`isCampaignFinal`)** | *(Cierre de campaña)* | Grabadora de voz |

**Totales verificados:** `24` mapas de campaña/ruta · `4` jefes (`L3`, `L6`, `L9`, `L12`) · `29` aristas dirigidas de campaña · `5` bifurcaciones (`L6`, `L9`, `L10`, `L11`, `L21`) · `5` puntos de convergencia (`L7`, `L10`, `L11`, `L24`, `L12`).

---

## 2. Diagrama completo del grafo de campaña

```mermaid
flowchart TD
    L1["L1 Andén Cero"] --> L2["L2 Vías Olvidadas"] --> L3["L3 Eco Menor ★"]
    L3 --> L4["L4 Estación Marea"] --> L5["L5 Cavernas Reflectantes"] --> L6["L6 Guardián del Silencio ★"]

    L6 --> L15["L15 Depósito de Agua"]
    L6 --> L17["L17 Cámaras de Control ◇"] --> L18["L18 Pasillo de lo No Dicho ◇"]
    L15 --> L7["L7 Voltaje Nocturno"]
    L18 --> L7

    L7 --> L8["L8 Pasillo Inverso"] --> L9["L9 Espejo Roto ★"]
    L9 --> L10["L10 Brisa Alta"]
    L9 --> L13["L13 Estación Espejo ◇"] --> L10

    L10 --> L11["L11 Cumbre Tormentosa"]
    L10 --> L16["L16 Jardín de Vuelta"] --> L11

    L11 --> L12["L12 La Voz Original ★ FINAL"]
    L11 --> L14["L14 Vía del Cielo ◇"] --> L12
    L11 --> L19["L19 Descenso de lo Pendiente"] --> L20["L20 Sala de Espera"] --> L21["L21 La Llamada que Sí Llega"]

    L21 --> L22["L22 Archivo de las Voces ◇"] --> L24["L24 Andén de la Mañana"]
    L21 --> L23["L23 Patio entre Estaciones ◇"] --> L24
    L24 --> L12
```

---

## 3. Los 6 niveles secretos: desbloqueo, ancla y retorno real

| ID | Nombre | Regla real de desbloqueo (`15_level_manager.js` y `20_screens.js`) | Ancla visual | Ofrecido en bifurcación (`SECRET_ROUTE_STOPS`) | Retorno desde mapa (`next` / `LEVEL_NEXT`) | Retorno si se entra desde bifurcación |
|---|---|---|---|---|---|---|
| `S1` | Habitación 0 | `≥ 6` niveles no-secretos completados | `L6` (Tramo II) | `L6` | `L1` | Bifurcación de `L6` (`[L15, L17]`) |
| `S2` | Vacío Eterno | `L12` completado | `L12` (Tramo V) | `L19` | `L12` | Destino de `L19` (`[L20]`) |
| `S3` | Andén Negativo | `L6` completado | `L6` (Tramo II) | `L6` | `L1` | Bifurcación de `L6` (`[L15, L17]`) |
| `S4` | La Última Cinta | `L9` completado | `L9` (Tramo III) | `L9` | `L12` | Bifurcación de `L9` (`[L10, L13]`) |
| `S5` | Raíces del Prisma | `L9` completado | `L9` (Tramo III) | `L9` | `L9` | Bifurcación de `L9` (`[L10, L13]`) |
| `S6` | Hoyo Negro | `L12` completado | `L12` (Tramo V) | *(solo desde mapa)* | `null` → vuelve al selector | — |

---

## 4. Transiciones directas vs bifurcaciones

- **Salida única (`choices.length === 1 && !secret`):** tras el recuerdo narrativo (`MEMORIES_BY_LEVEL`), `openTravelRoute()` inicia directamente el siguiente nivel sin interrumpir con el mapa global (p. ej. `L1 → L2 → L3 → L4 → L5 → L6`, `L15 → L7 → L8 → L9`, `L19 → L20 → L21`, `L24 → L12`).
- **Bifurcación (`choices.length > 1` o parada secreta abierta):** `openTravelRoute()` despliega `#routeChoice` con los destinos habilitados, tipo de camino, convergencia y acceso al mapa completo (`[ESC]`).
- **Final de campaña (`L12`, `isCampaignFinal: true`):** `completeLevel()` dispara `showFinalCinematic()`.
- **Uso de `LEVEL_SELECT_ORDER`:** solo determina la prioridad de búsqueda del nodo recomendado y el orden de lectura; **nunca** desbloquea niveles ni sustituye al grafo.
