#!/usr/bin/env node
/**
 * EMO-SHIFT TRAVEL — Reproducible itch.io HTML5 ZIP builder & validator
 * Regenera ./build desde la raíz, empaqueta el contenido de ./build con
 * index.html en la raíz exacta del ZIP en dist/emo-shift-travel-itchio.zip
 * y valida las restricciones oficiales de itch.io:
 *   - index.html en la raíz del ZIP (sin carpeta contenedora extra)
 *   - <= 1000 archivos extraídos
 *   - <= 500 MB descomprimidos
 *   - Ninguna ruta > 240 caracteres
 *   - Rutas relativas limpias y sensibles a mayúsculas/minúsculas
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const BUILD_DIR = path.join(ROOT, 'build');
const DIST_DIR = path.join(ROOT, 'dist');
const STAGE_DIR = path.join(DIST_DIR, '_itch_stage');
const OUT_ZIP = path.join(DIST_DIR, 'emo-shift-travel-itchio.zip');

// Excluir archivos de hosting/docs no requeridos en el ZIP HTML5 de itch.io
const ITCH_EXCLUDED_ROOT_FILES = new Set(['vercel.json', 'README.md']);

function walkFiles(dir, base = dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    const rel = path.relative(base, abs).replace(/\\/g, '/');
    if (entry.isDirectory()) {
      walkFiles(abs, base, out);
    } else {
      const stat = fs.statSync(abs);
      out.push({ abs, rel, size: stat.size });
    }
  }
  return out;
}

function main() {
  // 1. Regenerar ./build desde la raíz (fuente única de verdad)
  execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'sync-build.mjs')], {
    cwd: ROOT,
    stdio: 'inherit',
  });

  // 2. Preparar staging limpio para itch.io
  fs.mkdirSync(DIST_DIR, { recursive: true });
  if (fs.existsSync(STAGE_DIR)) fs.rmSync(STAGE_DIR, { recursive: true, force: true });
  fs.cpSync(BUILD_DIR, STAGE_DIR, {
    recursive: true,
    filter: (srcPath) => {
      const rel = path.relative(BUILD_DIR, srcPath).replace(/\\/g, '/');
      if (!rel) return true;
      return !ITCH_EXCLUDED_ROOT_FILES.has(rel);
    },
  });

  // 3. Validar restricciones de itch.io sobre el staging
  const files = walkFiles(STAGE_DIR);
  const totalBytes = files.reduce((s, f) => s + f.size, 0);
  const maxPathLen = files.reduce((m, f) => Math.max(m, f.rel.length), 0);
  const hasRootIndex = files.some((f) => f.rel === 'index.html');

  if (!hasRootIndex) throw new Error('[package:itch] ERROR: falta index.html en la raíz del paquete.');
  if (files.length > 1000) throw new Error(`[package:itch] ERROR: ${files.length} archivos supera el límite de 1000 en itch.io.`);
  if (totalBytes > 500 * 1024 * 1024) throw new Error(`[package:itch] ERROR: ${(totalBytes / 1048576).toFixed(2)} MB supera 500 MB.`);
  if (maxPathLen > 240) throw new Error(`[package:itch] ERROR: ruta de ${maxPathLen} caracteres supera 240.`);

  // Verificar que index.html no tenga rutas absolutas ni referencias faltantes (case-sensitive)
  const indexHtml = fs.readFileSync(path.join(STAGE_DIR, 'index.html'), 'utf8');
  const fileSet = new Set(files.map((f) => f.rel));
  const assetRefs = [];
  const refRe = /(?:src|href)=["']([^"']+)["']/gi;
  let m;
  while ((m = refRe.exec(indexHtml)) !== null) {
    const raw = m[1].split('?')[0];
    if (/^(https?:|data:|mailto:|#)/i.test(raw)) continue;
    if (raw.startsWith('/')) {
      throw new Error(`[package:itch] ERROR: ruta absoluta detectada en index.html: ${raw}`);
    }
    assetRefs.push(raw);
    if (!fileSet.has(raw)) {
      throw new Error(`[package:itch] ERROR: recurso referenciado faltante o distinto en mayúsculas: ${raw}`);
    }
  }

  // 4. Comprimir el CONTENIDO del staging directamente en la raíz del ZIP
  if (fs.existsSync(OUT_ZIP)) fs.rmSync(OUT_ZIP, { force: true });
  if (process.platform === 'win32') {
    const psCmd = `Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::CreateFromDirectory('${STAGE_DIR.replace(/'/g, "''")}', '${OUT_ZIP.replace(/'/g, "''")}', [System.IO.Compression.CompressionLevel]::Optimal, $false)`;
    execFileSync('powershell', ['-NoProfile', '-Command', psCmd], { stdio: 'inherit' });
  } else {
    execFileSync('zip', ['-r', '-q', OUT_ZIP, '.'], { cwd: STAGE_DIR, stdio: 'inherit' });
  }

  // 5. Verificar que el ZIP realmente tiene index.html en su raíz y listar conteo
  if (process.platform === 'win32') {
    const verifyCmd = `Add-Type -AssemblyName System.IO.Compression.FileSystem; $z=[System.IO.Compression.ZipFile]::OpenRead('${OUT_ZIP.replace(/'/g, "''")}'); $entries=$z.Entries | ForEach-Object { $_.FullName -replace '\\\\','/' }; $hasIdx=($entries -contains 'index.html'); $cnt=$entries.Count; $z.Dispose(); if(-not $hasIdx){ Write-Error 'index.html NOT AT ZIP ROOT'; exit 1 }; Write-Output ("ZIP_VERIFIED entries=" + $cnt + " rootIndex=" + $hasIdx)`;
    execFileSync('powershell', ['-NoProfile', '-Command', verifyCmd], { stdio: 'inherit' });
  }

  // Limpiar staging temporal
  fs.rmSync(STAGE_DIR, { recursive: true, force: true });

  const zipMB = (fs.statSync(OUT_ZIP).size / (1024 * 1024)).toFixed(2);
  const rawMB = (totalBytes / (1024 * 1024)).toFixed(2);
  console.log(`[package:itch] OK — ${path.relative(ROOT, OUT_ZIP)} (${zipMB} MB ZIP / ${rawMB} MB extraído · ${files.length} archivos · ruta máx ${maxPathLen} chars · ${assetRefs.length} refs en index.html verificadas).`);
}

main();
