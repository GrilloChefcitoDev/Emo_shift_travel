# MAPA DEL MUNDO Y REGIONES — EMO-SHIFT TRAVEL

## 1. Estructura general de El Andén Cero
El mundo liminal está organizado en **5 Actos narrativos** (24 niveles de campaña y rutas alternas) más **6 Niveles Secretos** accesibles desde hitos de la travesía y desde el Mapa de Campaña (`js/20_screens.js`).

| Acto | Región / Bioma | Niveles | Emoción eje | Identidad ambiental y atmósfera |
|---|---|---|---|---|
| **Acto I** | Estaciones de Brasa | `L1`, `L2`, `L3` (Jefe) | **Ira** | Andenes nocturnos, vías olvidadas, barreras frágiles `BB`, faroles ámbar y trenes distantes. |
| **Acto II** | Mareas, Depósitos y Control | `L4`, `L5`, `L6` (Jefe), `L15`, `L17`, `L18` | **Calma + Ira** | Estaciones inundadas, cavernas reflectantes, válvulas de vapor y pasillos cerrados. |
| **Acto III** | Red de Voltaje y Espejos | `L7`, `L8`, `L9` (Jefe), `L13` | **Miedo** | Cables nocturnos, pasillos inversos, plataformas ocultas `H`, reflejos fracturados. |
| **Acto IV** | Cumbres, Brisas y Jardines | `L10`, `L11`, `L14`, `L16` | **Alegría** | Corrientes ascendentes, resortes, vegetación brotando entre rieles, altura abierta. |
| **Acto V** | Lo Pendiente y El Umbral Final | `L19`, `L20`, `L21`, `L22`, `L23`, `L24`, `L12` (Jefe Final) | **Las 4 emociones** | Sala de espera, archivos de voces, patio entre estaciones y la arena de La Voz Original. |
| **Secretos** | Capas Ocultas del Andén | `S1`, `S2`, `S3`, `S4`, `S5`, `S6` | **Combinadas** | Habitaciones cerradas, vacío silencioso, andén negativo, la cara B de la cinta, raíces del prisma y hoyo negro. |

---

## 2. Navegación del Mapa de Campaña (`js/20_screens.js`)
- **Vista topológica por columnas de Acto** con enlaces SVG direccionales (`main`, `route`, `secret`), sin cruces saturados.
- **Filtros por Acto** (`Todos`, `Acto I`–`V`, `Secretos`) y **panel de detalle lateral** mostrando nombre, subtítulo, estado (completado/abierto/bloqueado), emoción, conexiones salientes y mejor tiempo.
- **Selector de bifurcaciones in-game (`openTravelRoute` en `js/15_level_manager.js`):** al salir de un nodo ramificado (`L6`, `L9`, `L11`, `L21`) muestra tarjetas claras indicando ruta principal, ruta alterna, punto de convergencia y recuerdos ocultos desbloqueados.
