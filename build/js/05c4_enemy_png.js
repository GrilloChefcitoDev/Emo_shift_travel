/* ============================================================
   EMO-SHIFT TRAVEL v9.6 — MÓDULO 5c4: ENEMIGOS PNG
   ------------------------------------------------------------
   Carga los sprites PNG reales del autor desde assets/enemies/
   y los dibuja en vez del RLE de WORLD_DATA cuando estén
   disponibles. Mantiene el RLE como fallback.

   Mapeo de SPECIES (clave actual) → carpeta PNG (assets/enemies/):
     terrestres v13.0 → ground_v13 (4–6 cuadros por secuencia)
     voladores        → sus carpetas y arte previo, sin cambios

   v11.3+ — Animación basada en TIEMPO REAL (performance.now()) para
   especies direccionales: cadencia independiente de los FPS del
   dispositivo.

   NO se sustituyen por círculos ni formas genéricas: si el PNG
   no está disponible, se cae al RLE original (que ya es un sprite
   pixel-art completo, no placeholder).

   Restringe el recoloreo: los PNG ya tienen su color base pintado,
   no se les aplica tint global (a diferencia del motor RLE que
   recolorea por emoción).
   ============================================================ */
"use strict";

const ENEMY_PNG = {
  // Mapeo de SPECIES key → carpeta PNG (sin extensión)
  // Para direccional: walk_${dir}_${NN}.png
  spriteMap: {
    // v13.0 — secuencias terrestres ampliadas a partir de los sprites
    // completos del proyecto que antes estaban archivados y sin cargar.
    brasita: { folder: 'ground_v13/brasita', n: 6, w: 24, h: 15, groundRedesign: true, facing: 'east' },
    gotita:  { folder: 'ground_v13/gotita',  n: 6, w: 47, h: 25, groundRedesign: true },
    voltio:  { folder: 'voltio',    n: 3, w: 22, h: 20 },
    petalo:  { folder: 'cefiro',    n: 3, w: 26, h: 20 },
    ferrus:  { folder: 'ground_v13/ferrus',  n: 4, w: 26, h: 27, groundRedesign: true },
    hueso:   { folder: 'sombrita', n: 3, w: 22, h: 24 },
    // Auditoría cuadro por cuadro: los seis originales del Ratico miran al
    // este. Los cuadros 3 y 4 inclinan el cuerpo al correr, no son un giro;
    // se mantiene la misma orientación y se voltea la secuencia completa.
    ratico:  { folder: 'ground_v13/ratico',  n: 6, w: 19, h: 15, groundRedesign: true, facing: 'east' },
    farolin: { folder: 'ground_v13/farolin', n: 6, w: 47, h: 25, groundRedesign: true },
  },

  imgCache: {},   // clave: "folder|fi" o "folder|east|NN" → Image
  loaded: false,
  pending: 0,

  preload(){
    if(this.loaded && this.pending === 0) return;
    for(const sp in this.spriteMap){
      const m = this.spriteMap[sp];
      if(m.directional){
        // v11.3+ — Especie direccional: cargar walk_east_NN.png y walk_west_NN.png
        for(const dir of ['east','west']){
          for(let i = 0; i < m.n; i++){
            const path = `assets/enemies/${m.folder}/walk_${dir}_${String(i).padStart(2,'0')}.png`;
            const img = new Image();
            const key = `${m.folder}|${dir}|${i}`;
            if(this.imgCache[key]) continue;
            this.imgCache[key] = img;
            this.pending++;
            img.onload = img.onerror = () => { this.pending--; if(this.pending<=0) this.loaded = true; };
            img.src = path;
          }
        }
      } else {
        // Clásico: cargar frame_N.png
        for(let i = 0; i < m.n; i++){
          const path = `assets/enemies/${m.folder}/frame_${i}.png`;
          const img = new Image();
          const key = `${m.folder}|${i}`;
          if(this.imgCache[key]) continue;
          this.imgCache[key] = img;
          this.pending++;
          img.onload = img.onerror = () => { this.pending--; if(this.pending<=0) this.loaded = true; };
          img.src = path;
        }
      }
    }
    if(this.pending === 0) this.loaded = true;
  },

  // Devuelve la Image cargada para (species, frameIndex, dir?). null si no.
  // v11.3+ — Para especies direccionales, fi puede ser número y dir='east'/'west'.
  getImage(species, fi, dir){
    const m = this.spriteMap[species];
    if(!m) return null;
    let key;
    if(m.directional){
      const d = (dir === 'east') ? 'east' : 'west';
      key = `${m.folder}|${d}|${fi}`;
    } else {
      key = `${m.folder}|${fi}`;
    }
    const img = this.imgCache[key];
    if(!img || !img.complete || img.naturalWidth === 0) return null;
    return img;
  },

  // Dibuja el enemigo con PNG. Devuelve true si lo dibujó.
  // (sx, sy) = centro del enemigo en pantalla. drawH = alto deseado.
  // flip = e.dir > 0 (true = mira al ESTE, false = mira al OESTE).
  // Las especies direccionales pueden cargar imágenes east/west separadas.
  tryDraw(ctx, e, sx, sy, drawH, drawW, flip){
    if(!this.loaded) this.preload();
    const species = e.variant;
    const m = this.spriteMap[species];
    if(!m) return false;
    // Frame index
    const def = SPECIES[species] || ENEMY_SPRITES[species];
    if(!def) return false;

    let fi;
    if(m.directional){
      // v11.3+ — Animación basada en tiempo real: 200ms/frame = 5 fps.
      // performance.now() da ms desde page load. El frame index se
      // calcula cíclicamente, sin depender de los FPS del dispositivo.
      const msPerFrame = 200;
      const moving = (e.alive !== false);  // siempre true mientras viva
      if(moving){
        const now = performance.now();
        const phaseOffset = (e.phase || 0) * 1000;  // offset por entidad
        fi = Math.floor((now + phaseOffset) / msPerFrame) % m.n;
        if(fi < 0) fi += m.n;
      } else {
        fi = 0;  // pose de reposo
      }
    } else {
      // Frame index clásico (especies no direccionales)
      const t = Game.time * def.fps + (e.phase || 0) * 4;
      fi = Math.floor(t) % m.n;
      if(fi < 0) fi += m.n;
    }

    // v11.3+ — Para especies direccionales, elige la imagen según flip.
    // flip=true → mira al ESTE → walk_east_NN.png
    // flip=false → mira al OESTE → walk_west_NN.png
    // NO se hace mirror horizontal: cada dirección tiene su propia animación.
    const dir = flip ? 'east' : 'west';
    const img = m.directional ? this.getImage(species, fi, dir) : this.getImage(species, fi);
    if(!img) return false;

    // Calcula el tamaño de dibujo: mantiene el aspect ratio del PNG.
    // drawH viene dado por SPECIES.h (altura visual objetivo).
    const aspect = m.w / m.h;
    const dW = drawH * aspect;
    const dH = drawH;
    const dx = sx - dW/2;
    const bob = (def.mode === 'fly') ? Math.sin(Game.time*0.1 + e.phase)*2 : 0;
    const footY = sy + (e.hitH || def.hitH)/2;
    const dy = def.mode === 'ground' ? footY - dH : sy - dH/2;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    // v11.3+ — Para direccional no se hace flip; el PNG ya es direccional.
    if(m.directional){
      ctx.drawImage(img, dx, dy + bob, dW, dH);
    } else if((((m.frameFacing && m.frameFacing[fi]) || m.facing || 'west') === 'east') ? !flip : flip){
      ctx.translate(sx, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(img, -dW/2, dy + bob, dW, dH);
    } else {
      ctx.drawImage(img, dx, dy + bob, dW, dH);
    }
    ctx.restore();
    return true;
  }
};

// Arranca la precarga
ENEMY_PNG.preload();
