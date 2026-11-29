# EMO-SHIFT TRAVEL · Correcciones visuales y de niveles v13.7

**Fecha:** 30 de octubre de 2026  
**Base:** v13.6 UNIFIED  
**Alcance:** cinemática final, tienda, colocación de resortes, orientación de enemigos y documentación.

## Cambios realizados

### Cierre narrativo y decorado

- Se redujo el texto de la cinemática a 11 px Silkscreen y se calcula el ancho de cada línea con `measureText`, evitando saltos arbitrarios por cantidad de caracteres.
- El fondo recibe marquesina, ventanales, lámparas, señalética de vías, reloj de andén, maleta y planta, con colores sólidos de madera, jade, piedra y papel. Se quitó el panel rectangular de ancho casi completo; queda una placa corta y discreta detrás de los subtítulos.
- Se corrigió el anclaje de Nara en esa escena: los pies coinciden con el suelo del andén, manteniendo el modelo y la animación intactos.
- Se conserva la secuencia, su duración, el botón de saltar, la narración, el registro de recuerdos y el retorno al mapa.

### Tienda

- El objeto de mundo `M` ahora es un puesto de trueque pixel-art: marquesina, tablón con nombre, productos visibles y mostrador anclado al suelo. Interacción `E`, alcance y colisión no cambian.
- La interfaz se rehízo con saldo destacado y tres categorías: Mejoras, Suministros y Recuerdos. Cada ficha usa un icono pixel-art dibujado sobre una cuadrícula, descripción breve, precio y botón explícito.
- Se mantienen los mismos objetos, precios, efectos de compra, validaciones, persistencia, estados máximos y cierre con `E`/`ESC`. Ningún asset externo se descargó ni se incorporó.

### Niveles y orientación

- L2: resorte de `(99,13)` reubicado a `(82,13)`, con suelo y altura libre para su impulso.
- L10: resorte de `(87,13)` reubicado a `(54,13)`, fuera de la plataforma que bloqueaba su uso.
- Ratico: sus frames de giro 3 y 4 se normalizan visualmente antes de espejar el PNG según la dirección de desplazamiento. La IA, daño, hitboxes y ciclo de animación se conservan.

## Referencias visuales consultadas

Se revisaron ejemplos de tiendas indie en itch.io para estudiar señalización del puesto, lectura de productos y estados de compra. La implementación usa arte procedural original y principios de composición, no los archivos de esas páginas.

- [Tropical Night UI — Brunka Games](https://brunkagames.itch.io/tropical-night-ui)
- [Pixel Shopkeeper & Tycoon Kit — riclmbr](https://riclmbr.itch.io/pixel-shopkeeper-tycoon-kit-376-shop-sim-sprites-pixel-art)
- [Storefront Shop UI — Falvey](https://falvey.itch.io/storefront-shop-ui-16-pixel-shop-ui-parts)

## Verificación

46 módulos pasan `node --check`. `dev/validate_levels_v9.py` no detecta rutas o fragmentos inalcanzables en 27 mapas; L14 requiere habilidades según su diseño. Un chequeo adicional confirma que los cuatro resortes de L2/L10 conservan suelo sólido y siete celdas sin techo sólido. La suite Playwright pasa 11/11 comprobaciones y registra cero errores de página o recursos inesperados. En una sesión de navegador también se verificó el cobro de 80 FTS (180→100), 3 suministros y 5 cosméticos; no se produjeron errores de JavaScript. Capturas de tienda, puesto exterior y cinemática: `dev/artifacts/v13.7/`.

La prueba automatizada no sustituye recorrer manualmente todos los mapas ni comprobar todos los saltos con mando/teclado. Los ocho archivos idle opcionales de Nara siguen ausentes y usan el fallback previsto; no se alteró su cargador.

## Límites

No se modificó `js/07_player.js`, el arte de Nara, sus controles, colisiones o mecánicas. La pasada de nivel se concentra en los problemas reportados de resortes; no supone una prueba manual exhaustiva de cada objeto interactivo de los 27 mapas.
