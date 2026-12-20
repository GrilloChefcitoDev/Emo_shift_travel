# LEVEL DESIGN — FICHA DE LOS 30 NIVELES

Todas las geometrías residen en `js/05_levels.js` (tile `28 × 28 px`), pasan por el pulido automático de nichos NPC y barreras (`applyP08LevelPolish`) y están validadas por BFS estructural (`30/30` alcanzables desde spawn `'P'` hasta salida `'D'`).

| ID | Nombre | Acto / Tipo | Emoción base | Mecánica principal | NPC (`'Q'`) / Lore | Conexión saliente |
|---|---|---|---|---|---|---|
| `L1` | Andén Cero | Acto I · Principal | Ira | Movimiento, salto, dash sobre `BB` | Eco de Tomás + 3 Lore | `L2` |
| `L2` | Vías Olvidadas | Acto I · Principal | Ira | Cadenas de saltos y enemigos terrestres | — | `L3` |
| `L3` | Eco Menor | Acto I · Jefe | Ira | Arena Jefe #1 (`menor`) + Interludio Hospital #1 | — | `L4` |
| `L4` | Estación Marea | Acto II · Principal | Calma | Flotación en agua y caída amortiguada | Eco de Tomás + 2 Lore | `L5` |
| `L5` | Cavernas Reflectantes | Acto II · Principal | Calma | Agua, vapor y barreras mixtas | — | `L6` |
| `L6` | Guardián del Silencio | Acto II · Jefe | Calma | Arena Jefe #2 (`guardian`) + Hospital #2 + Decisión Aurelio | — | `L15`, `L17` (+`S1`,`S3`) |
| `L15` | Depósito de Agua | Acto II · Ruta A | Calma | Combo Ira→válvula + Calma→vapor | Don Aurelio + 2 Lore | `L7` |
| `L17` | Cámaras de Control | Acto II · Ruta B | Ira | Interruptores, compuertas y `centinela` élite | — | `L18` |
| `L18` | Pasillo de lo No Dicho | Acto II · Ruta B | Miedo | Ritmo tenso con `centella` y plataformas estrechas | — | `L7` |
| `L7` | Voltaje Nocturno | Acto III · Principal | Miedo | Revelación de plataformas ocultas `H` + `centella` | Lira + 2 Lore | `L8` |
| `L8` | Pasillo Inverso | Acto III · Principal | Miedo | Lectura inversa, voladores y `centella`/`centinela` | — | `L9` |
| `L9` | Espejo Roto | Acto III · Jefe | Miedo | Arena Jefe #3 (`espejo`) + Hospital #3 + Decisión Lira | — | `L10`, `L13` (+`S4`,`S5`) |
| `L13` | Estación Espejo | Acto III · Ruta | Miedo | Cristales frágiles, botones y `centella` | Don Aurelio + 2 Lore | `L10` |
| `L10` | Brisa Alta | Acto IV · Principal | Alegría | Doble salto, corrientes ascendentes y Farolines | Eco de Tomás + 2 Lore | `L11`, `L16` |
| `L16` | Jardín de Vuelta | Acto IV · Ruta | Alegría | Resortes encadenados y caminos bajos con Miedo | Lira + 2 Lore | `L11` |
| `L11` | Cumbre Tormentosa | Acto IV · Principal | Alegría | Síntesis de las 4 emociones + `centinela` élite | El Maquinista | `L12`, `L14`, `L19` |
| `L14` | Vía del Cielo | Acto IV · Ruta | Alegría | Plataformeo aéreo avanzado con `centella` | — | `L12` |
| `L19` | Descenso de lo Pendiente | Acto V · Ruta Ext. | Calma | Descenso controlado con faroles de descanso | — | `L20` (+`S2`) |
| `L20` | Sala de Espera | Acto V · Ruta Ext. | Calma | Ritmo pausado narrativo y descanso | Eco de Tomás | `L21` |
| `L21` | La Llamada que Sí Llega | Acto V · Ruta Ext. | Miedo | Bifurcación final hacia archivo/patio + `centella` | 1 Lore | `L22`, `L23` |
| `L22` | Archivo de las Voces | Acto V · Ruta Ext. | Calma | Reliquia opcional + `centinela` | 1 Lore | `L24` |
| `L23` | Patio entre Estaciones | Acto V · Ruta Ext. | Alegría | Reliquia opcional + resortes | 1 Lore | `L24` |
| `L24` | Andén de la Mañana | Acto V · Ruta Ext. | Miedo | Preparación final antes del umbral + `centinela` | Eco de Tomás + 1 Lore | `L12` |
| `L12` | La Voz Original | Acto V · Jefe Final | Ira | Arena Jefe #4 (`final`) → Umbral Final (Finales A/B/C) | — | Finales A/B/C |
| `S1` | Habitación 0 | Secreto | Miedo | Recuerdo oculto con Ira + Calma habilitadas | — | `L1` |
| `S2` | Vacío Eterno | Secreto | Calma | Recorrido flotante con `centella`/`centinela` | — | `L12` |
| `S3` | Andén Negativo | Secreto | Miedo | Reflejo duro del andén inicial con Ira + Calma | — | `L1` |
| `S4` | La Última Cinta | Secreto | Ira | Cara B de la cinta de Tomás con `centella`/`centinela` | — | `L12` |
| `S5` | Raíces del Prisma | Secreto | Miedo | Recorrido vertical de vapor + encuentro con Maquinista | El Maquinista | `L9` |
| `S6` | Hoyo Negro | Secreto | Ira | Desafío opcional final de precisión con `centinela` | — | Selector |

**Criterios de aceptación por nivel:** spawn seguro sobre suelo sólido, alcance de `'D'` verificable, todos los `'Q'` despejados de pilares `#`, checkpoints `'C'` funcionales, fragmentos de lore en suelo transitable.
