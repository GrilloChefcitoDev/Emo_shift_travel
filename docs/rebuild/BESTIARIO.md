# BESTIARIO — LAS 10 ESPECIES DEL ANDÉN CERO

**Fuente en código:** `js/05c_asset_sprites.js` (`ENEMY_VARIANTS`, `LEVEL_ENEMY_MIX`), `js/36_enemy_sprites.js` (`ENEMY_LORE`), `js/07_player.js` (`updateEnemies`), `js/14_render.js` (render + halo de silueta + proyectiles), `js/37_bestiary.js` (UI interactiva).

| # | Clave | Nombre | Rol táctico | HP | Patrón / IA | Interacción emocional y contrajuego | Recompensa |
|---|---|---|---|---|---|---|---|
| 1 | `ratico` | Ratico | Patrulla terrestre | 1 | Patrulla estable con giro en bordes y muros | Salto encima o dash de Ira; halo sutil mejora visibilidad sobre ladrillo oscuro | `+10 ★` |
| 2 | `brasita` | Brasita | Perseguidor | 1 | Detecta a Nara en rango, muestra anticipación (`telegraph`) y embiste | **Calma** reduce su impulso; **Ira** dash la corta de frente | `+10 ★` |
| 3 | `hueso` | Hueso | Volador de zona | 1 | Flota en órbita aérea y pica cuando Nara cruza debajo | **Miedo** lo frena y abre ventana; doble salto de **Alegría** lo esquiva | `+10 ★` |
| 4 | `ferrus` | Ferrus | Defensivo blindado | 1 | Avanza con escudo frontal visible que repele embestidas frontales | **Calma** enfría/desactiva el escudo frontal; también vulnerable desde atrás o desde arriba | `+12 ★` |
| 5 | `farolin` | Farolín | Apoyo / aéreo | 1 | Flota en ritmo sinusoidal iluminando corredores | Con **Alegría**, rebotar encima impulsa mucho más alto y recarga el dash aéreo | `+10 ★` |
| 6 | `voltio` | Voltio | Volador rápido | 1 | Patrulla veloz con descensos eléctricos en Acto III | **Miedo** atenúa su velocidad y anuncia su trayecto | `+12 ★` |
| 7 | `silbo` | Silbo | Emboscador / presión | 1 | Se desliza en tramos de viento y pasillos estrechos | Lectura de ritmo con **Alegría** o corte con **Ira** | `+10 ★` |
| 8 | `ceniza` | Ceniza | Enemigo de zona | 1 | Presiona plataformas cortas en tramos avanzados | **Calma** facilita controlar el salto sobre su zona | `+12 ★` |
| 9 | `centella` | **Centella** *(Nuevo)* | **Atacante a distancia** | 1 | Mantiene distancia, muestra anillo de carga dorado y dispara chispa horizontal (`Game.enemyProjectiles`) | Su proyectil se esquiva saltando o **se destruye en el aire con dash de Ira** | `+15 ★` |
| 10 | `centinela` | **Centinela** *(Nuevo)* | **Élite / Minijefe** | **3** | Custodia pasillos clave; barra de 3 bloques de vida; carga onda expansiva rasante telegrafiada | Requiere 3 golpes (dash de **Ira** o pisotón seguro tras saltar su onda); breve invulnerabilidad entre golpes | **`+20 ★`** |

---

## Reglas de justicia en combate
- Ningún enemigo golpea sin lectura previa: `brasita`, `centella` y `centinela` emiten una señal visual concéntrica (`telegraph`) antes de ejecutar su ataque.
- Los jugadores pueden esquivar enemigos en la mayoría de los corredores sin estar obligados a limpiar cada sala salvo en arenas de jefe.
- Todas las especies descubiertas y derrotadas persisten en `Game.bestiaryData` (`SAVE_VERSION = 10`) y se consultan desde el Menú Principal (`BESTIARIO`) o el Menú de Pausa.
