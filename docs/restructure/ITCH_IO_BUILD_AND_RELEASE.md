# Build HTML5 y Guía de Publicación en itch.io — EMO-SHIFT TRAVEL

## 1. Regeneración reproducible desde la raíz
```powershell
node scripts/sync-build.mjs
node scripts/sync-build.mjs --check-only
npm run package:itch
```
- **Paquete generado:** `dist/emo-shift-travel-itchio.zip` (`index.html` en la raíz del ZIP, rutas 100 % relativas, sin backups ni archivos de desarrollo).
- **Verificación sobre el ZIP extraído:** Ejecutada en Chrome Headless CDP sirviendo una copia recién descomprimida del ZIP (`scratch/test_extracted_itch_zip.mjs`), verificando arranque, prólogo, gameplay `L1` (Nara v3.1 + Tomás v3), `L13` (compuerta corregida), `L4` (agua + Calma), pausa, guardado y `0` errores de consola / `0` peticiones 404.

## 2. Cómo sustituir la versión publicada en itch.io
1. Abrir el panel del proyecto en itch.io (**Edit game**).
2. En **Uploads**, conservar o archivar la versión anterior si deseas respaldo en itch.io (también existe copia local en `backup_pre_restructure_v9/dist/emo-shift-travel-itchio_pre_v9.zip`).
3. Subir `dist/emo-shift-travel-itchio.zip`.
4. Marcar **This file will be played in the browser**.
5. Configurar viewport recomendado: **960 × 540** (o **1280 × 720**), con **Fullscreen button** activado y **Mobile friendly** opcional.
6. Guardar y verificar en modo incógnito (para evitar caché antiguo del navegador).

## 3. Procedimiento de rollback
Si necesitases volver al estado previo a esta reestructuración:
1. Restaurar `index.html`, `js/`, `css/` desde `backup_pre_restructure_v9`.
2. Ejecutar `node scripts/sync-build.mjs` y `npm run package:itch`.
