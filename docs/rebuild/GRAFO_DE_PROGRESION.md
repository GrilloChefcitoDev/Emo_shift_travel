# GRAFO DE PROGRESIÓN — EMO-SHIFT TRAVEL

**Fuente única de verdad en código:** `LEVELS[k].next` y `LEVEL_NEXT` en `js/05_levels.js`, resuelto exclusivamente por `completeLevel()` y `openTravelRoute()` en `js/15_level_manager.js` y `journeyTargets()` en `js/20_screens.js`. El orden visual del selector nunca altera la progresión.

---

## 1. Grafo de campaña principal y rutas alternas (24 niveles)
```mermaid
flowchart LR
  L1["L1 Andén Cero"] --> L2["L2 Vías Olvidadas"] --> L3["L3 Eco Menor (Jefe)"]
  L3 --> L4["L4 Estación Marea"] --> L5["L5 Cavernas Reflectantes"] --> L6["L6 Guardián del Silencio (Jefe)"]
  L6 --> L15["L15 Depósito de Agua"] --> L7["L7 Voltaje Nocturno"]
  L6 --> L17["L17 Cámaras de Control"] --> L18["L18 Pasillo de lo No Dicho"] --> L7
  L7 --> L8["L8 Pasillo Inverso"] --> L9["L9 Espejo Roto (Jefe)"]
  L9 --> L10["L10 Brisa Alta"] --> L11["L11 Cumbre Tormentosa"]
  L9 --> L13["L13 Estación Espejo"] --> L10
  L10 --> L16["L16 Jardín de Vuelta"] --> L11
  L11 --> L12["L12 La Voz Original (Final)"]
  L11 --> L14["L14 Vía del Cielo"] --> L12
  L11 --> L19["L19 Descenso de lo Pendiente"] --> L20["L20 Sala de Espera"] --> L21["L21 La Llamada que Sí Llega"]
  L21 --> L22["L22 Archivo de las Voces"] --> L24["L24 Andén de la Mañana"] --> L12
  L21 --> L23["L23 Patio entre Estaciones"] --> L24
```

---

## 2. Reglas de desbloqueo y retorno de los 6 niveles secretos
| ID | Nombre | Regla de desbloqueo (`refreshSecretRouteUnlocks`) | Retorno en `LEVEL_NEXT` / `next` | Función narrativa |
|---|---|---|---|---|
| `S1` | Habitación 0 | Completar `>= 6` niveles no secretos | `L1` (o bifurcación de origen) | Recuerdos guardados en silencio; aporta al Final C |
| `S2` | Vacío Eterno | Completar `L12` | `L12` (o bifurcación `L19`) | Pausa liminal de introspección |
| `S3` | Andén Negativo | Completar `L6` | `L1` (o bifurcación `L6`) | Reflejo inverso del andén con Ira + Calma |
| `S4` | La Última Cinta | Completar `L9` | `L12` (o bifurcación `L9`) | Cara B de la cinta de Tomás; clave para Final C |
| `S5` | Raíces del Prisma | Completar `L9` | `L9` | Conversación con El Maquinista Silencioso sobre la frecuencia del umbral |
| `S6` | Hoyo Negro | Completar `L12` | Selector (`null`) | Reto opcional de dominio total con las 4 emociones |

---

## 3. Interludios, decisiones y desbloqueo de finales
- **Tras `L3`:** Interludio de hospital #1 (Tomás coloca/ajusta los auriculares).
- **Tras `L6`:** Interludio de hospital #2 + **Decisión de Don Aurelio** (`acompanar` / `soltar`) + apertura de `S1`/`S3`.
- **Tras `L9`:** Interludio de hospital #3 + **Decisión de Lira** (`acompanar` / `espacio`) + apertura de `S4`/`S5`.
- **Tras `L12`:** **Umbral Final** (`openFinalThresholdDecision`):
  - **Final A** (*Regresar a la vida*): siempre disponible.
  - **Final B** (*Permanecer en el umbral*): siempre disponible.
  - **Final C** (*La Frecuencia Verdadera*, secreto): disponible si `(decisiones >= 1 && (secretos >= 1 || rutasAlternas >= 2) && almas >= 2)` o si se completó la ruta de comprensión `L22`–`L24` + `S1`.
