# GUÍA UI/UX Y ACCESIBILIDAD — EMO-SHIFT TRAVEL

**Fuente en código:** `index.html`, `css/styles.css`, `js/20_screens.js`, `js/21_options.js`, `js/22_controls_remap.js`, `js/23_customize.js`, `js/29_shop.js`, `js/33_inventory.js`, `js/37_bestiary.js`, `js/41_narrative_choices.js`.

---

## 1. Pantallas integradas (sin funciones "Próximamente")
| Pantalla | Acceso | Estado | Descripción clave |
|---|---|---|---|
| **Menú Principal** | Inicio / `ESC` | Funcional | Fondo pixel-art animado (`#menuBgCanvas`), logo protagonista único (`assets/ui/logo.png`), botón dinámico `CONTINUAR · X/24` cuando hay progreso, `INICIAR VIAJE / NUEVA PARTIDA`, `MAPA DE CAMPAÑA`, `DIARIO Y ALMAS`, `PERSONALIZAR`, `MEJORAS`, `BESTIARIO`, `LOGROS`, `CO-OP LOCAL`, `OPCIONES`, `CONTROLES`, `CRÉDITOS`. |
| **Mapa de Campaña** | Menú / tras nivel | Funcional | Vista topológica por 5 Actos + Secretos, enlaces SVG sin cruces, filtros, panel lateral y teclado/ratón/táctil. |
| **Selector de Bifurcaciones** | Salida de `L6`, `L9`, `L11`, `L21` | Funcional | Tarjetas con tipo de ruta, convergencia y desvíos secretos disponibles. |
| **Personalizar** | Menú (`PERSONALIZAR`) | Funcional | Guardarropa real con vista previa animada en Canvas (`REPOSO/CORRER/SALTAR/DASH` × 4 emociones), compra y equipamiento persistente de atuendos, bufandas y gorros anclados. |
| **Diario y Almas** | Menú (`DIARIO Y ALMAS`) | Funcional | Registro de las 4 almas, decisiones de Don Aurelio y Lira, interludios de hospital, finales vistos e historial de diálogos. |
| **Bestiario** | Menú y Pausa | Funcional | Lista de 10 especies con barra de descubrimiento, fichas detalladas, teclado (`↑↓`, `ESC`) y restauración limpia a menú o pausa. |
| **Tienda e Inventario** | Tienda in-game / `TAB` o `I` | Funcional | Costes unificados en `★ Estrellas Corazón`, consumibles y reliquias persistentes. |
| **Opciones y Controles** | Menú y Pausa | Funcional | Volúmenes independientes (música/efectos), intensidad sacudida (`0–150%`), asistencia salto (`0–100%`), **velocidad de texto** (`Lento/Normal/Rápido`), reducir partículas, FPS, debug, remapeo completo P1/P2. |

---

## 2. Accesibilidad y adaptabilidad
- **Navegación con teclado:** foco visible en botones, `ESC` universal para cerrar cualquier pantalla y volver al origen sin callejones sin salida.
- **Accesibilidad jugable:** `Asistencia salto` amplía coyote/buffer; `Intensidad sacudida = 0%` elimina el temblor de cámara; `Reducir partículas` mejora rendimiento; `Velocidad de texto` adapta la lectura; `prefers-reduced-motion` respetado en CSS.
- **Pantallas pequeñas:** aviso `#tooSmallNotice` bajo `480 × 270 px`, media queries responsivas en `css/styles.css` para `<= 680 px` y `<= 480 px`.
