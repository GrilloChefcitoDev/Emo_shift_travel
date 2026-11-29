/* ============================================================
   EMO-SHIFT TRAVEL v11.4+ — MÓDULO 36: SPRITES LATERALES DE ENEMIGOS
   ------------------------------------------------------------
   Cada enemigo normal se redibuja como pixel-art procedural lateral (E/W),
   adaptado al tono melancólico y aventurero del juego.

   v12.4 — La antigua silueta humanoide del Vigía se reemplazó por Farolín,
   una criatura original, baja y terrestre inspirada en los faroles del andén.

   Integración: `tryDraw()` es el primer intento en drawEnemyCreature
   (14_render.js). Si devuelve false, cae al PNG/RLE existente.
   ============================================================ */
"use strict";

const ENEMY_PX_SPRITES = {
  cache: {},
  clear(){ this.cache = {}; },

  _canvas(w, h){
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    return cv;
  },

  _blit(cctx, map, pal, ox, oy, scale){
    const requiredW = Math.max(0, ...map.map(row => row.length)) * scale + ox;
    const requiredH = map.length * scale + oy;
    // Algunos dibujos antiguos tenían filas más anchas/altas que el marco
    // declarado. Amplía el lienzo antes de pintar para no cortar contornos.
    if(requiredW > cctx.canvas.width || requiredH > cctx.canvas.height){
      cctx.canvas.width = Math.max(cctx.canvas.width, requiredW);
      cctx.canvas.height = Math.max(cctx.canvas.height, requiredH);
      cctx.imageSmoothingEnabled = false;
    }
    for(let y=0; y<map.length; y++){
      const row = map[y];
      for(let x=0; x<row.length; x++){
        const c = row[x];
        if(c === ' ' || c === '.') continue;
        const col = pal[c];
        if(!col) continue;
        cctx.fillStyle = col;
        cctx.fillRect(ox + x*scale, oy + y*scale, scale, scale);
      }
    }
  },

  _flip(cv){
    const f = this._canvas(cv.width, cv.height);
    const fc = f.getContext('2d');
    fc.imageSmoothingEnabled = false;
    fc.save(); fc.translate(cv.width, 0); fc.scale(-1, 1);
    fc.drawImage(cv, 0, 0); fc.restore();
    return f;
  },

  // BRASITA — carbón bajo y compacto con cresta de ceniza
  _buildBrasita(dir, fi){
    const W=20, H=12, S=2;
    const cv = this._canvas(W*S, H*S);
    const cc = cv.getContext('2d');
    cc.imageSmoothingEnabled = false;
    const pal = {K:'#080403',c:'#1a0e08',C:'#2e1a10',L:'#4a2a18',g:'#0a0604',o:'#c46a2a',O:'#c18b6c',a:'#5a4a3a',A:'#8a7a6a'};
    const lit = (fi===1);
    const cr = lit?'o':'g', cb = lit?'O':'g';
    const map = [
      '                    ',
      '       aAaa          ',
      '      aAaaaaa        ',
      '     aAaaaaaaA       ',
      '      aAaaaaa        ',
      '       aaa           ',
      '   KKKKKKKKKKKKKKK   ',
      '  KCCCCCLLLLLLCCCCK  ',
      ' KCCLLL' + cr+cr+cr+cr + 'LLLLLCCCCK  ',
      ' KCC' + cr + 'OO' + cr + 'OO' + cr + 'LLLLLLCCCCK ',
      ' KCCLLL' + cr+cr+cr+cr + 'LLLLLCCCCK  ',
      '  KCCCCLLLLLLLLCCCCK ',
    ];
    this._blit(cc, map, pal, 0, 0, S);
    return dir==='west' ? this._flip(cv) : cv;
  },

  // GOTITA — agua asimétrica
  _buildGotita(dir, fi){
    const W=18, H=14, S=2;
    const cv = this._canvas(W*S, H*S);
    const cc = cv.getContext('2d');
    cc.imageSmoothingEnabled = false;
    const pal = {K:'#040810',d:'#0a1828',p:'#1a3a4a',P:'#2a556a',b:'#4a7a8a',c:'#a8c8d8',C:'#d8e8f0',g:'#3a5a3a',n:'#e8f0f4',N:'#a8d8e8'};
    const map = [
      '                  ',
      '                  ',
      '       KKK       ',
      '      KpPpK      ',
      '     KpPPPPK     ',
      '    KpPPbbPPpK    ',
      '   KpPPbNbPPpK    ',
      '   KPbNbPPPPpK   ',
      '  KpPbNNcbPPpK   ',
      '  KpPPPPCPPPpK    ',
      '  KPggPPPPPPPPpK ',
      '  KPPPPPPPPPPPPPK ',
      '  KKKKKKKKKKKKKKK ',
      '                  ',
    ];
    this._blit(cc, map, pal, 0, 0, S);
    return dir==='west' ? this._flip(cv) : cv;
  },

  // VOLTIO — pequeña polilla de señal hecha de bobinas y alas de cobre.
  _buildVoltio(dir, fi){
    const W=20,H=18,S=2,cv=this._canvas(W*S,H*S),cc=cv.getContext('2d');cc.imageSmoothingEnabled=false;
    const pal={K:'#10151a',d:'#27313a',D:'#3d4b51',s:'#56625f',m:'#73796b',c:'#b6aa8f',C:'#c9bea5',o:'#a9634d',O:'#bd8067',y:'#b49c69',Y:'#c2ad7d'};
    const wing=fi===1;
    const map=(wing?[
      '       KKKK         ','      KdyydK        ','    KKddCCddKK      ','  KKddCc  cCddKK    ',' KdOdK KKKK KdOdK   ','KddoK KdOdyK KddoK  ',' KK   KdYYdK   KK   ','   KK KdYYdK KK     ','     KKdCCdKK       ','      KddddK        ','     KdCddC dK      ','    KdC KKC KdK     ','      K K K K       ','       K   K        ','       O   O        ','      K     K       ','                    ','                    '
    ]:[
      '       KKKK         ','      KdyydK        ','     KddCCddK       ','     KdCc  cCdK     ','  KKKKdKKKKdKKKK    ',' KKddK KdOdyK KddKK ',' KdOdK KdYYdK KdOdK ','  KK   KdYYdK   KK  ','     KKdCCdKK       ','      KddddK        ','     KdCddCdK       ','    KdCK KKC dK      ','      K K K K       ','       K   K        ','       O   O        ','      K     K       ','                    ','                    '
    ]).map(row=>row.trimEnd());
    this._blit(cc,map,pal,0,0,S);
    cc.fillStyle='#c2ad7d';cc.fillRect(9*S,5*S,2*S,2*S);
    return dir==='west'?this._flip(cv):cv;
  },

  // PÉTALO — vegetal con tallo y hojas
  _buildPetalo(dir, fi){
    const W=16, H=18, S=2;
    const cv = this._canvas(W*S, H*S);
    const cc = cv.getContext('2d');
    cc.imageSmoothingEnabled = false;
    const pal = {K:'#080a08',k:'#2a2010',t:'#2a2010',T:'#4a3a18',g:'#3a4a2a',G:'#5a6a3a',L:'#7a8a4a',o:'#3a3a2a',f:'#c8a8c8',F:'#e8c8d8',n:'#c2a66a',N:'#a8a050'};
    const fold = (fi===1);
    const map = [
      '                ',
      '                ',
      '       Ff       ',
      '      fFfFf     ',
      '       fFf       ',
      '      KTTTK     ',
      '      KTTTK     ',
      '     gKTTTKg    ',
      '   ggGKTTTKGgg  ',
      '  gGGLKTTTKLGGg ',
      '  gGLLKTTTKLLGg ',
      '   gGLKTTTKLGg  ',
      '    gKTTTTTk    ',
      '    KTTTTTTK    ',
      '    KTTnNNTTK    ',
    ];
    this._blit(cc, map, pal, 0, 0, S);
    if(!fold){
      cc.fillStyle = '#5a6a3a';
      cc.fillRect(2*S, 7*S, 3*S, 4*S);
      cc.fillStyle = '#7a8a4a';
      cc.fillRect(2*S, 7*S, 1*S, 4*S);
      cc.fillStyle = '#3a4a2a';
      cc.fillRect(1*S, 8*S, 1*S, 2*S);
    }
    return dir==='west' ? this._flip(cv) : cv;
  },

  // FERRUS — centinela de chatarra pesado y ancho
  _buildFerrus(dir, fi){
    const W=18, H=16, S=2;
    const cv = this._canvas(W*S, H*S);
    const cc = cv.getContext('2d');
    cc.imageSmoothingEnabled = false;
    const pal = {K:'#080608',i:'#2a2a2e',I:'#4a4a4e',L:'#6a6a6e',r:'#7a3a2a',R:'#9a5a3a',s:'#1a1a1e',w:'#3a3a2a',p:'#5a4a3a'};
    const vibrate = (fi===1)?1:0;
    const map = [
      '                  ',
      '         KK       ',
      '        KIIK      ',
      '        KILIK     ',
      '     KK KIIIIK    ',
      '    KIIIIIIIIIK   ',
      '   KIILLIIIILLIIK ',
      '   KILrrIIIrrLIK ',
      '   KILrrIIIrrLIK ',
      '   KIILLIIIILLIIK',
      '  KIIIIwwwwIIIIIK ',
      '  KIwwwwwwwwwwIIK ',
      '  KIIIIIIIIIIIIIK ',
      '   KKI   III  IKK',
      '     KK     KK    ',
      '                  ',
    ];
    this._blit(cc, map, pal, vibrate, 0, S);
    return dir==='west' ? this._flip(cv) : cv;
  },

  // HUESO — polilla espectral de hueso y tela, con alas plegadas que se abren.
  _buildHueso(dir, fi){
    const W=20,H=18,S=2,cv=this._canvas(W*S,H*S),cc=cv.getContext('2d');cc.imageSmoothingEnabled=false;
    const pal={K:'#11131a',d:'#292b34',D:'#44434a',b:'#8b8579',B:'#b8ad98',w:'#d2c8b4',v:'#595466',V:'#777386',c:'#27222c',r:'#a9634d',e:'#bda878'};
    const map=(fi===1?[
      '        KKKK        ','       KBwwBK       ','      KBBwwBBK      ','     KBBwccwBBK     ','    KBBwceewwBBK    ','    KBBwceewwBBK    ','     KBBwccwBBK     ','      KBBwwBBK      ','       KBBBBK       ','      KddKKddK      ','   KKKKddddddKKKK   ',' KKBvvvKKddKKvvvBKK ','KBBvvvK KddK KvvvBBK',' KKBvvK KddK KvvBKK ','   KKK  KddK  KKK   ','        KddK        ','       K K K        ','      KK   KK       '
    ]:[
      '        KKKK        ','       KBwwBK       ','      KBBwwBBK      ','     KBBwccwBBK     ','    KBBwceewwBBK    ','    KBBwceewwBBK    ','     KBBwccwBBK     ','      KBBwwBBK      ','       KBBBBK       ','      KddKKddK      ','     KKddddddKK     ','      KvvKKvvK      ','      KvvKKvvK      ','       KddKKdK      ','        KddK        ','       KddK         ','       K K K        ','      KK   KK       '
    ]).map(row=>row.trimEnd());
    this._blit(cc,map,pal,0,0,S);
    // Máscara legible: dos sombras de ojo, un pequeño destello de marfil.
    cc.fillStyle='#d2c8b4';cc.fillRect(8*S,5*S,2*S,2*S);cc.fillRect(12*S,5*S,2*S,2*S);
    cc.fillStyle='#595466';cc.fillRect(9*S,5*S,1*S,1*S);cc.fillRect(13*S,5*S,1*S,1*S);
    return dir==='west'?this._flip(cv):cv;
  },

  // RATICO — criatura veloz baja y alargada
  _buildRatico(dir, fi){
    const W=20, H=12, S=2;
    const cv = this._canvas(W*S, H*S);
    const cc = cv.getContext('2d');
    cc.imageSmoothingEnabled = false;
    const pal = {K:'#080406',d:'#1a1008',b:'#3a2010',B:'#5a3a18',L:'#7a5a38',g:'#5a4a3a',e:'#0a0608',E:'#c3ab78',w:'#3a3028',W:'#5a4a38'};
    const stride = (fi===1);
    const map = stride ? [
      '                    ',
      '                    ',
      '                    ',
      '                    ',
      '   KK   KKKKK       ',
      '  KKK  KBBeEBK     ',
      '   KK  KBeEeEBK    ',
      '   KKK KBBBBBK     ',
      '    KKKKBBBBBK     ',
      '     K  K K       ',
      '     KK K KK      ',
      '                    ',
    ] : [
      '                    ',
      '                    ',
      '                    ',
      '                    ',
      '   KK   KKKKK       ',
      '  KKK  KBBeEBK     ',
      '   KK  KBeEeEBK    ',
      '   KKK KBBBBBK     ',
      '    KKKKBBBBBK     ',
      '      K K  K      ',
      '      K KK  K      ',
      '                    ',
    ];
    this._blit(cc, map, pal, 0, 0, S);
    return dir==='west' ? this._flip(cv) : cv;
  },

  // FAROLÍN — criatura de andén baja: cuerpo musgoso, cuatro patas y una
  // pequeña luz cálida. Sus dos poses cambian el pulso de la antena.
  _buildFarolin(dir, fi){
    const W=22, H=16, S=2;
    const cv=this._canvas(W*S,H*S), cc=cv.getContext('2d');
    cc.imageSmoothingEnabled=false;
    const pal={
      K:'#10151a', d:'#202a2d', D:'#33413b', m:'#53634b', M:'#71805a',
      g:'#394a38', G:'#60764a', o:'#a85e34', O:'#d58a45', y:'#bca76f',
      Y:'#d8cba9', e:'#f4e8c8'
    };
    const glow=fi===1?'Y':'y';
    const map=[
      '          K          ',
      '          D          ',
      '         D'+glow+'D         ',
      '          D          ',
      '        KDDD K       ',
      '      KKDDDDDKK      ',
      '     KDmDDDDDmDK     ',
      '    KDmmDDDDDmmDK    ',
      '   KDmMDDDDDDMmDK   ',
      '   KDmMDDDDDDMmDK   ',
      '    KDDDDDDDDDDK    ',
      '     KKDDDDDDKK     ',
      '    K  K    K  K    ',
      '    D  D    D  D    ',
      '    K  K    K  K    ',
      '   KG  G    G  GK   ',
    ];
    this._blit(cc,map,pal,0,0,S);
    cc.fillStyle='#d8cba9';
    cc.globalAlpha=fi===1?0.9:0.55;
    cc.fillRect(10*S,2*S,2*S,2*S);
    cc.globalAlpha=1;
    return dir==='west'?this._flip(cv):cv;
  },

  get(species, dir, fi){
    const key = `${species}|${dir}|${fi}`;
    if(this.cache[key]) return this.cache[key];
    let cv;
    if(species === 'brasita') cv = this._buildBrasita(dir, fi);
    else if(species === 'gotita') cv = this._buildGotita(dir, fi);
    else if(species === 'voltio') cv = this._buildVoltio(dir, fi);
    else if(species === 'petalo') cv = this._buildPetalo(dir, fi);
    else if(species === 'ferrus') cv = this._buildFerrus(dir, fi);
    else if(species === 'hueso') cv = this._buildHueso(dir, fi);
    else if(species === 'ratico') cv = this._buildRatico(dir, fi);
    else if(species === 'farolin') cv = this._buildFarolin(dir, fi);
    if(cv) this.cache[key] = cv;
    return cv;
  },

  tryDraw(ctx, e, sx, sy, drawH, drawW, flip){
    const species = e.variant;
    if(species === 'eco') return false;
    if(!['brasita','gotita','voltio','petalo','ferrus','hueso','ratico','farolin'].includes(species)) return false;
    // Las criaturas terrestres rediseñadas usan sus secuencias PNG de 4–6
    // cuadros. Los voladores conservan intacto este dibujo procedural.
    if(typeof ENEMY_PNG!=='undefined' && ENEMY_PNG.spriteMap[species]?.groundRedesign) return false;
    const def = SPECIES[species];
    if(!def) return false;
    const msPerFrame = 200;
    const now = performance.now();
    const phaseOffset = (e.phase || 0) * 1000;
    const nFrames = 2;
    let fi = Math.floor((now + phaseOffset) / msPerFrame) % nFrames;
    if(fi < 0) fi += nFrames;
    const dir = flip ? 'east' : 'west';
    const cv = this.get(species, dir, fi);
    if(!cv) return false;
    const targetH = def.h;
    const targetW = Math.round(targetH * (cv.width / cv.height));
    const dx = sx - targetW/2;
    const dy = def.mode === 'ground'
      ? sy + (e.hitH || def.hitH) / 2 - targetH
      : sy - targetH/2 + Math.sin(Game.time*0.1 + (e.phase||0))*2;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(cv, dx, dy, targetW, targetH);
    ctx.restore();
    return true;
  },
};
