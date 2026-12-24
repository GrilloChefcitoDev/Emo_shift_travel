#!/usr/bin/env node
/**
 * EMO-SHIFT TRAVEL — Reproducible itch.io DEMO HTML5 ZIP builder
 * Usa la MISMA fuente de verdad que el juego completo, configura
 * js/48_release_channel.js en canal 'DEMO' (L1-L6 jugables, L7+ y S1-S6
 * reservados para la versión completa), recorta música/jefes fuera del
 * arco de demo y empaqueta dist/emo-shift-travel-itchio-DEMO.zip con
 * index.html en la raíz exacta del ZIP.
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
const STAGE_DIR = path.join(DIST_DIR, '_itch_demo_stage');
const OUT_ZIP = path.join(DIST_DIR, 'emo-shift-travel-itchio-DEMO.zip');

const EXCLUDED_DEMO_PATHS = new Set([
  'vercel.json',
  'assets/musica/miedo.mp3',
  'assets/musica/alegria.mp3',
  'assets/musica/secreto.mp3',
  'assets/musica/finalboss.mp3',
  'assets/bosses_v2/espejo_sheet.png',
  'assets/bosses_v2/final_sheet.png',
]);

function walkFiles(dir, base = dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    const rel = path.relative(base, abs).replace(/\\/g, '/');
    if (entry.isDirectory()) walkFiles(abs, base, out);
    else out.push({ abs, rel, size: fs.statSync(abs).size });
  }
  return out;
}

function main() {
  execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'sync-build.mjs')], { cwd: ROOT, stdio: 'inherit' });

  fs.mkdirSync(DIST_DIR, { recursive: true });
  if (fs.existsSync(STAGE_DIR)) fs.rmSync(STAGE_DIR, { recursive: true, force: true });
  fs.cpSync(BUILD_DIR, STAGE_DIR, {
    recursive: true,
    filter: (srcPath) => {
      const rel = path.relative(BUILD_DIR, srcPath).replace(/\\/g, '/');
      if (!rel) return true;
      return !EXCLUDED_DEMO_PATHS.has(rel);
    },
  });

  // Activar canal 'DEMO' SOLO en el staging del paquete Demo (la raíz y ./build siguen en 'FULL')
  const rcPath = path.join(STAGE_DIR, 'js', '48_release_channel.js');
  const rcSrc = fs.readFileSync(rcPath, 'utf8');
  if (!rcSrc.includes("const BUILD_CHANNEL = 'FULL';")) {
    throw new Error('[package:itch:demo] No se encontró BUILD_CHANNEL en js/48_release_channel.js');
  }
  fs.writeFileSync(rcPath, rcSrc.replace("const BUILD_CHANNEL = 'FULL';", "const BUILD_CHANNEL = 'DEMO';"), 'utf8');

  const files = walkFiles(STAGE_DIR);
  const totalBytes = files.reduce((s, f) => s + f.size, 0);
  if (!files.some(f => f.rel === 'index.html')) throw new Error('Falta index.html en raíz de staging');

  if (fs.existsSync(OUT_ZIP)) fs.rmSync(OUT_ZIP, { force: true });
  if (process.platform === 'win32') {
    const psCmd = `Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::CreateFromDirectory('${STAGE_DIR.replace(/'/g, "''")}', '${OUT_ZIP.replace(/'/g, "''")}', [System.IO.Compression.CompressionLevel]::Optimal, $false)`;
    execFileSync('powershell', ['-NoProfile', '-Command', psCmd], { stdio: 'inherit' });
  } else {
    execFileSync('zip', ['-r', '-q', OUT_ZIP, '.'], { cwd: STAGE_DIR, stdio: 'inherit' });
  }

  fs.rmSync(STAGE_DIR, { recursive: true, force: true });
  const zipMB = (fs.statSync(OUT_ZIP).size / 1048576).toFixed(2);
  const rawMB = (totalBytes / 1048576).toFixed(2);
  console.log(`[package:itch:demo] OK — ${path.relative(ROOT, OUT_ZIP)} (${zipMB} MB ZIP / ${rawMB} MB extraído · ${files.length} archivos · canal DEMO L1-L6).`);
}

main();
