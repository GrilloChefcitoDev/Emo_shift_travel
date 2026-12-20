# PLAN DE PRUEBAS Y MATRIZ DE VERIFICACIÓN (27 CHECKS)

Este plan cubre los 27 requisitos de verificación obligatorios (Sección 5.5 del Prompt Maestro) ejecutados de forma automatizada contra el artefacto de producción `./build` mediante Chrome DevTools Protocol (CDP), diferenciando con honestidad lo automatizado de lo que requiere prueba humana presencial.

| # | Área / Prueba | Mecanismo de verificación |
|---|---|---|
| 1 | Inicio limpio sin errores de consola ni 404 | Servidor local `./build` en `/` (Vercel) y `/html/12345/` (itch.io) |
| 2 | Menú principal: logo único, fondo animado, `INICIAR`/`CONTINUAR`, botones | DOM + inspección visual de captura `01_menu_principal.png` |
| 3 | Prólogo `STORY_INTRO` (15 viñetas, canon Nara en coma + cinta Tomás) | Inspección de estado `story` + texto sin contradicciones |
| 4 | Movimiento horizontal, salto variable, coyote time, jump buffer | `TST-01..04` en nivel `L1` |
| 5 | Dash de Ira + ruptura de barreras `BB` | `TST-05` sobre barrera en `L1` |
| 6 | Calma: flotación en agua y vapor de válvulas | `TST-06..07` en `L4`/`L15` |
| 7 | Miedo: revelación de plataformas ocultas `H` | `TST-08` en `L7` |
| 8 | Alegría: doble salto, corrientes y rebote sobre `farolin` | `TST-09` en `L10` |
| 9 | Combate y 10 especies (incluye `centella` proyectil + `centinela` 3 HP + `ferrus` escudo) | Simulación directa en niveles `L7`, `L11`, `L17` |
| 10 | Daño, invulnerabilidad temporal, checkpoint y reaparición | `TST-10..11` |
| 11 | 4 Jefes (`L3`, `L6`, `L9`, `L12`) e intros alineadas al canon | Verificación de carga + `BOSS_INTROS` |
| 12 | 30/30 niveles alcanzables estructuralmente (BFS) y nichos `'Q'` despejados | Verificador de geometría sobre los 30 mapas |
| 13 | Mapa de campaña topológico (5 Actos + Secretos) y selector de bifurcaciones | `MAP-01..08` |
| 14 | 19/19 fragmentos de Lore en suelo transitable | Auditoría de coordenadas contra tiles `#` |
| 15 | 4 almas con voz propia en 11 paradas `'Q'` + registro `soulsMet` y `dialogueLog` | Interacción `talkToBrother()` en `L1`, `L15`, `L7`, `L11` |
| 16 | Interludios de hospital (`L3`, `L6`, `L9`) y decisiones (`L6`, `L9`) | Ejecución controlada de `maybeRunHospitalInterludeAndDecision` |
| 17 | Umbral Final (`L12`): 3 finales (`A`, `B`, `C` secreto desbloqueable) | Verificación de `canUnlockSecretEndingC()` y `showFinalCinematic('A'/'B'/'C')` |
| 18 | `PERSONALIZAR` funcional (sin "Próximamente"), compra y equipamiento en vivo | Apertura real + compra + captura `03_personalizar_funcional.png` |
| 19 | `DIARIO Y ALMAS` con almas, decisiones y registro | Apertura real + captura `05_diario_almas.png` |
| 20 | `BESTIARIO` con 10 especies + navegación teclado y cierre limpio `ESC` | Apertura desde menú y pausa + `handleBestiaryInput('Escape')` |
| 21 | Tienda, Mejoras e Inventario con costes unificados | Verificación de precios y consumo |
| 22 | Pausa, Opciones (incl. `Velocidad de texto`) y Controles reasignables | Cambios en DOM + persistencia |
| 23 | Guardado `SAVE_VERSION = 10`, recarga real y migración desde `v9` | Inyección de save `v9`, reload y verificación de datos intactos |
| 24 | Co-op local sin doble simulación de enemigos/jefes | Inspección de loop fijo con `Game.coopMode = true` |
| 25 | Adaptabilidad visual (desktop `1280×720`, base `960×540`, móvil `360×640`) | Resize + inspección sin desbordes fatales |
| 26 | Build de producción Vercel (`./build`) y `vercel.json` | `npm run build:web` + `sync-build.mjs --check-only` |
| 27 | Paquete ZIP itch.io (`dist/emo-shift-travel-itchio.zip`) | `npm run package:itch` validando raíz, `<1000` archivos, `<500 MB`, rutas `<240` chars |

> **Pruebas que siguen requiriendo validación humana presencial:** sensación subjetiva de juego de inicio a fin, mezcla de audio audible con parlantes/auriculares reales, juego táctil físico en smartphone y partida cooperativa con dos personas en un mismo teclado.
