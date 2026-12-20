# EMO-SHIFT TRAVEL — Especificación del QTE del Clímax (`L12 — La Voz Original`)

**Módulos:** [`js/10_boss.js`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/10_boss.js), [`js/14_render.js`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/14_render.js), [`js/18_input.js`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/18_input.js), [`js/21_options.js`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/21_options.js), [`js/46_cinematic_director.js`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/46_cinematic_director.js)

---

## 1. Alcance y disparador

- **Exclusivo de `L12 — La Voz Original`** al cruzar a su fase final (`Boss.phase === 4`). Ningún otro jefe, recuerdo ni nivel usa QTE.
- **Control dinámico:** lee `CinematicDirector.getInteractPrompt()` (tecla reasignada real de `Controls.p1.interact` —probado reasignado a `[F]`— o `[A / ✕]` si se usa mando Gamepad) y admite clic en canvas.

## 2. Modos de accesibilidad (`Game.settings.qteMode` en Opciones)

| Modo | Ventana | Interacción requerida | Resultado |
|---|---|---|---|
| `normal` *(por defecto)* | `165` ticks (`2.75 s`), zona dorada `34 %–78 %` | 1 pulsación de `interact` / clic / mando | Éxito: +1 HP, -1 HP al jefe, ventana de castigo ampliada (`stateT = -30`), anillo dorado |
| `extended` | `240` ticks (`4.0 s`), zona dorada `22 %–88 %` | 1 pulsación | Idéntica recompensa |
| `hold` | `240` ticks (`4.0 s`) | Mantener pulsada `interact` / mando `0.63 s` (`38` ticks) | Sin necesidad de reflejos rápidos; llena la barra de sincronización de casete |
| `auto` | `115` ticks (`1.9 s`) | Automática (sin fallo) | Sintoniza y resuelve limpiamente al `58 %` conservando el momento dramático |

## 3. Fallo, pérdida de foco y presentación pixel-art

- **Fallo / tiempo agotado:** nunca bloquea el combate ni borra progreso; deja al jefe en `Boss.state = 'recover'` (`stateT = 0`) con aviso sobrio *"ECO DISPERSADO"*.
- **Pérdida de foco (`visibilitychange` / `blur`):** `Boss.qte.t` se congela al 100 % mientras `CinematicDirector.isPausedByFocus()` es `true` (verificado en QA: 20 ticks en segundo plano = `0` avance).
- **UI pixel-art propia:** marco cuadrado armónico con 4 esquinas emocionales convergiendo sobre el jefe + panel inferior de casete con barra de ritmo y etiqueta dinámica de control.

**Evidencia visual:** [`qa_07_climax_qte_L12.png`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/cinematics/screenshots/qa_07_climax_qte_L12.png)
