# EMO-SHIFT TRAVEL — Diseño UX del Mapa de Campaña (Prompt 05)

**Etapa:** Prompt 05 — Rediseño funcional del mapa de campaña y navegación de niveles  
**Fecha:** 2026-12-19  
**Alcance:** Interfaz del selector/mapa de campaña (`#levelSelect`) y pantalla de elección en bifurcaciones (`#routeChoice`). No se alteró la geometría física de los 30 niveles.

---

## 1. Diagnóstico UX del selector anterior

La auditoría de [js/20_screens.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/20_screens.js) y [css/styles.css](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/css/styles.css) detectó 8 problemas concretos que dificultaban la lectura del viaje:

1. **Agrupación por `world` rompía el orden real de la campaña:** niveles tardíos de la rama extendida tenían campos `world` heredados de zonas anteriores (`L20` tenía `world: 2`, `L21` tenía `world: 3`, `L24` tenía `world: 5` mientras el jefe final `L12` estaba en `world: 4`). Esto obligaba a trazar flechas retrocediendo hacia arriba cientos de píxeles a través de zonas ya completadas.
2. **Exceso de cruces y líneas gruesas (7–8 px):** el SVG se reconstruía en cada evento `scroll` y trazaba arcos sobre tarjetas y rótulos.
3. **Jerarquía borrosa entre estados:** los nodos bloqueados tenían `opacity: 1` y se distinguían mal de los disponibles; no había un indicador inmediato de progreso global (campaña, jefes, secretos, reliquias).
4. **Sobrecarga de texto en cada nodo:** cada tarjeta de `230 px` intentaba mostrar capítulo, subtítulo, mejor tiempo, reliquia y chip simultáneamente.
5. **Sin panel de detalle ni lectura de conexiones:** el jugador no podía ver explícitamente *"de dónde vengo"* y *"hacia dónde lleva"* un nodo ni qué requisito abre una estación bloqueada.
6. **Secretos compitiendo visualmente:** se colocaban desplazados sobre la cuadrícula principal sin separación clara de su carácter opcional.
7. **Falta de tecla `ESC` en mapa y bifurcaciones:** el usuario de teclado no podía salir del mapa ni de una bifurcación con Escape.
8. **Bifurcaciones con contexto insuficiente (`#routeChoice`):** mostraban solo nombre y subtítulo sin explicar qué camino es principal, cuál es ruta alterna/extendida ni dónde vuelve a converger.

---

## 2. Propuesta estructural y jerarquía visual

### Arquitectura de pantalla (Vista General + Filtro por Tramo + Inspector)

```text
+---------------------------------------------------------------------------------+
| MAPA DE CAMPAÑA                       [CAMPAÑA 6/24] [JEFES 2/4] [SEC 2/6] [ESC]|
| SIGUIENTE DESTINO: DEPÓSITO DE AGUA (L15) · 0/6 SECRETOS COMPLETADOS            |
+---------------------------------------------------------------------------------+
| [TODO EL VIAJE 6/24] [I] [II] [III] [IV] [V]                [● IR AL ACTUAL [G]]|
| ● Siguiente · ◆ Principal · ◇ Alterna · ★ Jefe · ✓ Completado · ◈ Secreto · · Bloq|
+------------------------------------------------------+--------------------------+
|                                                      | [★ JEFE] [COMPLETADO ✓]  |
|  TRAMO I · ANDÉN DE PARTIDA [IRA]               3/3  | L6 · TRAMO II · IRA      |
|    [L1] ──────► [L2] ──────► [L3 ★]                  | GUARDIÁN DEL SILENCIO    |
|                                │                     | "Lo que pesa cuando..."  |
|  TRAMO II · MAREA Y CONTROL [CALMA]             3/6  | +----------------------+ |
|    [L4] ──────► [L5] ──────► [L6 ★ ⇄2] ──┐           | | RELIQUIA: ◆ Corbata  | |
|                   ┌────────────┘  │      │           | | TIEMPO:   01:31.4    | |
|                   ▼               ▼      │           | | BIFURCACIÓN: 2 rutas | |
|    [L15 ●]      [L17 ◇] ──► [L18 ◇]      │ (margen   | +----------------------+ |
|                                          │  derecho) | VIENE DE: [L5]           |
|    - - - ◈ DESVÍOS SECRETOS - - - - - - -┘           | LLEVA A:  [L15] [L17]    |
|           [S1 ◈]          [S3 ◈]                     |                          |
|                                                      | [ REJUGAR ESTACIÓN ↵ ]   |
+------------------------------------------------------+--------------------------+
```

### Por qué esta estructura es más clara que la anterior
- **Flujo estrictamente hacia adelante (`0` retrocesos verticales):** los 24 niveles de campaña/ruta se agrupan en **5 Tramos topológicos (I–V)** alineados con el DAG real (`L1 → … → L12`), sin modificar `LEVELS[k].world` (conservando intactos música, paletas y desbloqueo de emociones).
- **Carriles dedicados sin cruces sobre tarjetas:**
  - Los atajos largos hacia el jefe final (`L11 → L12` y `L14 → L12`) recorren dos carriles expresos en el margen derecho dedicado (`padding-right: 42px`), sin tocar `L19–L24`.
  - Los enlaces a secretos descubiertos (`S1..S6`) bajan por el borde derecho del tramo hasta su bolsillo punteado (`◈ DESVÍOS SECRETOS DESCUBIERTOS`), sin pasar detrás de rutas intermedias.
  - Al enfocar o pasar el cursor por cualquier nodo, sus **aristas entrantes (verde agua)** y **salientes (dorado brillante)** se resaltan mientras el resto se atenúa (`opacity: 0.24`), haciendo inmediata la lectura de bifurcaciones y convergencias.
- **Diferenciación no dependiente solo del color:**
  - Principal: icono `◆` + borde sólido.
  - Ruta alterna: icono `◇` + chip `ALTERNA` + línea discontinua.
  - Jefe de tramo / Final: icono `★` + borde doble/acento cobre + chip `JEFE` / `FINAL` (y tarjeta ancha centrada para `L12`).
  - Secreto: icono `◈` + borde punteado violeta + bolsillo separado + nota sin spoilers para los aún ocultos.
  - Bifurcación: chip explícito `⇄ 2 RUTAS` / `⇄ 3 RUTAS`.
  - Bloqueado: icono `×`, atenuación visual (`opacity: 0.66`), cursor `not-allowed` y explicación exacta del requisito en el inspector.
- **Vista General + Enfoque por Tramo:** la pestaña `TODO EL VIAJE` muestra el mapa completo; las pestañas `I`–`V` (o teclas `1`–`6`) aíslan un tramo con botones contextuales (`← Viene de` / `Continúa en →`) para navegar entre capítulos sin desorientarse.

---

## 3. Reglas de interacción, controles y accesibilidad

| Entrada | Acción en `#levelSelect` | Acción en `#routeChoice` (bifurcación) |
|---|---|---|
| **Flechas / WASD** | Navegación espacial entre nodos visibles; actualiza inspector y resalta aristas. | Alterna entre destinos disponibles y botón de mapa. |
| **Enter / Espacio** | Entra al nodo enfocado **solo si está desbloqueado**; si está bloqueado, muestra requisito y bloquea la entrada. | Confirma el destino enfocado y carga el nivel. |
| **Tab / Shift+Tab** | Recorre filtros, nodos (en orden topológico) y acciones del inspector sin trampa de foco. | Recorre tarjetas de ruta y botón de mapa. |
| **Teclas `1`–`6`** | Cambia entre `TODO EL VIAJE` (`1`) y Tramos `I`–`V` (`2`–`6`). | — |
| **Tecla `G` / `Home`** | Enfoca y desplaza hacia el nodo actual recomendado (`siguiente destino`). | — |
| **Escape** | Cierra el mapa y regresa al menú principal. | Cierra la bifurcación y abre el mapa de campaña completo. |
| **Ratón / Toque** | Clic/toque en nodo desbloqueado entra; hover/enfoque muestra detalle; clic en píldora `VIENE DE`/`LLEVA A` salta a ese nodo. Objetivos táctiles `≥ 51 px`. | Clic/toque en tarjeta entra directamente al destino elegido. |

- **Accesibilidad:** `role="dialog" aria-modal="true"`, `aria-live="polite"` en `#campaignDetail`, `aria-label` descriptivo por nodo (ID, nombre, tipo y estado), `aria-disabled` en bloqueados y anillo de foco visible de alto contraste (`#f0dba0`).
- **Respuesta adaptable:** en escritorio (`≥ 901 px`), tablero a la izquierda + inspector fijo de `316 px` a la derecha; en pantallas medianas/móviles (`≤ 900 px`), el inspector se ancla debajo del tablero sin desbordamiento horizontal.

---

## 4. Capturas de verificación

- Vista general del mapa con bifurcación `L6` enfocada: [05_mapa_vista_general.png](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/redesign/screenshots/05_mapa_vista_general.png)
- Vista enfocada de Tramo II (bifurcación `L6 → L15 / L17` + secretos `S1 / S3`): [05_mapa_tramo_bifurcacion.png](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/redesign/screenshots/05_mapa_tramo_bifurcacion.png)
- Pantalla de elección de bifurcación en partida (`L11 → L12 / L14 / L19`): [05_overlay_bifurcacion.png](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/redesign/screenshots/05_overlay_bifurcacion.png)
