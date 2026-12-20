# EMO-SHIFT TRAVEL — Reporte de Pruebas del Mapa de Campaña (Prompt 05)

**Fecha de ejecución:** 2026-12-19  
**Entorno verificado:** Windows 11 · Node.js `v26.14.0` · Google Chrome `159.0.8154.58` (headless CDP)  
**Resoluciones probadas:** `1280 × 720`, `960 × 540` y `640 × 480` (móvil emulado)  
**Versiones probadas:** Raíz (`/index.html`) y Build generado (`/build/index.html`, `index.html sha256=33088e6ef5dd`).

---

## 1. Comandos ejecutados y resultados globales

| # | Comando | Alcance | Resultado |
|---|---|---|---|
| 1 | `node scripts/sync-build.mjs` | Sintaxis `48/48` scripts + regeneración de `./build` + paridad SHA-256. | **PASS** — `48/48` OK, `build/` sincronizado. |
| 2 | `node <scratch>/test_p05_map.js` | Matriz `MAP-01..MAP-08` en Chrome CDP sobre raíz + capturas PNG. | **PASS** — `8/8` aprobados, `0` errores consola/excepción/404. |
| 3 | `node <scratch>/test_p05_map.js --build` | Matriz `MAP-01..MAP-08` en Chrome CDP sobre `./build/index.html`. | **PASS** — `8/8` aprobados, `0` errores consola/excepción/404. |
| 4 | `node <scratch>/test_p04_matrix.js` | Regresión completa de gameplay (`TST-01..TST-14`, 30/30 niveles, `30/60/120 Hz`). | **PASS** — `14/14` aprobados, `0` errores consola/excepción/404. |

---

## 2. Resultados detallados de `MAP-01` a `MAP-08`

| Caso | Qué verifica | Raíz | `./build` | Evidencia medida |
|---|---|---|---|---|
| **MAP-01** | 24 nodos de campaña/ruta, 0 secretos visibles antes de desbloquear, nodo actual `L1` y guardia estricta en bloqueados (`L2`) | **PASS** | **PASS** | `mainCount=24`, `secretCount=0`, `edgeCount=29`, `stayedOnMap=true`, `detailHasLockNote=true`, `l1Current=true` |
| **MAP-02** | Reglas reales de desbloqueo de los 6 secretos (`S1..S6`), paridad 1:1 de las 35 aristas SVG y `0` aristas hacia atrás | **PASS** | **PASS** | `allSecretsUnlocked=true`, `renderedSecretsCount=6`, `totalEdges=35`, `missingEdges=[]`, `backwardEdges=[]` |
| **MAP-03** | Cambio a Tramo II por teclado (`3`), actualización viva del inspector (`GUARDIÁN DEL SILENCIO`) y resaltado de salidas (`L15, L17, S1, S3`) | **PASS** | **PASS** | `act2TabActive=true`, `highlightedOut=4`, `detailTitle="GUARDIÁN DEL SILENCIO"` |
| **MAP-04** | Navegación completa por teclado (`1` vista general, `ArrowRight` `L1→L2`, `G` al actual `L15`, entrar desde inspector, `ESC` al menú) | **PASS** | **PASS** | `afterRight="L2"`, `afterG="L15"`, `enteredLevel=true`, `escToMenu=true` |
| **MAP-05** | Transición directa en salida única (`L1→L2`) y selector enriquecido en bifurcación de 3 rutas (`L11→L12/L14/L19`) con texto de convergencia | **PASS** | **PASS** | `directToL2=true`, `rcShown=true`, `rcCards=["L12","L14","L19"]`, `hasConvText=true` |
| **MAP-06** | Retornos reales de los 6 secretos (`S1/S3→L1`, `S2/S4→L12`, `S5→L9`, `S6→null` vuelta al mapa) | **PASS** | **PASS** | `allMatch=true`, `s6BackToMap=true` |
| **MAP-07** | Guardado en `localStorage` y recarga completa de página conservando progreso, `S1`/`S3` y frontera `L15` | **PASS** | **PASS** | `done6=true`, `hasS1S3=true`, `frontierL15=true` |
| **MAP-08** | Adaptación responsive (`1280×720`, `960×540`, `640×480`), cero desborde horizontal, inspector visible y objetivos táctiles `≥ 48 px` | **PASS** | **PASS** | `1280×720: minH=57px`, `960×540: minH=57px`, `640×480: minH=51px`, `fitsWidth=true`, `detailVisible=true` |

---

## 3. Hallazgos visuales detectados y corregidos durante la verificación

1. **Arista ascendente `L16 → L11`:** en la primera iteración, `L16` estaba en fila 1 bajo `L10–L11` (fila 0), creando un enlace hacia arriba. Al recolocar `L10 → L16` en fila 0 y `L11 → L14` en fila 1, las 29 aristas de campaña avanzan estrictamente hacia abajo/adelante (`backwardEdges: []`).
2. **Doble marca `✓` en tarjetas completadas:** una regla heredada en `css/styles.css` (`#levelSelect .lvl-card.completed::after`) dibujaba una segunda marca sobre la reliquia. Anulada específicamente para `.cmap-node.completed::after`.
3. **Enlaces secretos detrás de `L17`/`L18`:** los enlaces `L6 → S1/S3` fueron enrutados por el borde derecho del tramo hasta el bolsillo de secretos, eliminando cruces sobre tarjetas.
4. **Contraste del overlay `#routeChoice`:** elevado el z-index (`10020`) y la opacidad del fondo (`rgba(8,13,17,0.96)` + tarjetas opacas) para evitar distracciones del HUD/escena detrás de la decisión de ruta.

---

## 4. Evidencias visuales capturadas

1. **Vista general del mapa (`1280 × 720`):** [05_mapa_vista_general.png](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/redesign/screenshots/05_mapa_vista_general.png)
2. **Vista de tramo con bifurcación y secretos (`Tramo II · L6` enfocado):** [05_mapa_tramo_bifurcacion.png](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/redesign/screenshots/05_mapa_tramo_bifurcacion.png)
3. **Selector de bifurcación en partida (`L11 → L12 / L14 / L19`):** [05_overlay_bifurcacion.png](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/redesign/screenshots/05_overlay_bifurcacion.png)

---

## 5. Limitaciones y pruebas manuales recomendadas

- **Interacción táctil en dispositivo físico:** los tamaños mínimos de botón fueron verificados (`≥ 51 px`), pero conviene validar en un teléfono real el desplazamiento vertical del tablero (`cmap-board-viewport`) junto al inspector inferior en pantallas pequeñas (`360 × 640`).
- **Títulos truncados con elipsis en tarjetas compactas:** nombres largos como *Guardían del Silencio* o *Cavernas Reflectantes* se abrevian en la tarjeta compacta y se muestran íntegros en el panel inspector derecho al enfocar o pasar el cursor; es un equilibrio deliberado para mantener 3 columnas limpias sin solapamiento.
- **No se alteró la geometría de los 30 mapas** ni se reescribieron aún cinemáticas, NPC ni arte final (corresponden a etapas posteriores al paquete 01–05).
