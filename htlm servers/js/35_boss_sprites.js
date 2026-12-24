/* ============================================================
   EMO-SHIFT TRAVEL v11.1+ — MÓDULO 35: SPRITES LATERALES DE JEFES
   ------------------------------------------------------------
   Cada jefe se dibuja como pixel-art PROCEDURAL lateral (Este/Oeste)
   adaptado al estilo de Nara: contorno oscuro, paleta atmosférica,
   silueta legible, animación de idle por frames.

   Cada jefe conserva su identidad:
     ECO MENOR        → espectro alto y delgado, humo ascendente
     GUARDIÁN         → coloso de piedra bajo y ancho, con núcleo
     ESPEJO ROTO      → cristal facetado, sharp, inestable
     LA VOZ ORIGINAL  → figura coronada con brazos emocionales

   Compromiso: dibuja DIRECTAMENTE en el canvas del juego, sin pasar
   por SpriteEngine.drawWorldAnchored. Cacheo por (tipo+dir+frame+emotion).
   ============================================================ */
"use strict";

const BOSS_PX_SPRITES = {
  cache: {},

  clear(){ this.cache = {}; },

  _canvas(w, h){
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    return cv;
  },

  _blit(cctx, map, pal, ox, oy, scale){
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

  // ECO MENOR — espectro de estación: máscara de carbón, corona de rescoldo
  // y manto abierto como un billete rasgado por el viento.
  _buildEcoMenor(dir, fi, emotion){
    const W=28,H=32,S=2,cv=this._canvas(W*S,H*S),cc=cv.getContext('2d');
    cc.imageSmoothingEnabled=false;
    const info=EMOTION_INFO[emotion]||EMOTION_INFO.ira;
    const pal={K:'#100d17',b:'#24212b',B:'#38333b',L:'#61555a',w:'#c9bea5',y:'#b58a59',g:'#bd8067',G:'#8f594c'};
    const maps=[
      [
        '            gggg            ','          gggggggg          ','         gg      gg         ','        gg  gggg  gg        ','          gg  gg             ','             gg              ','       KKKKKKKKKKKK          ','     KKbbbbbbbbbbbbKK        ','    KbBBBBBBBBBBBBBBbK       ','   KbBBLLLwwwwwwLLBBBbK      ','   KbBLLwBBwwBBwLLBbbK       ','   KbBLLwBBwwBBwLLBbbK       ','    KbBBLLLwwwwLLLBBbK       ','     KbBBBBBBBBBBBBbK        ','      KKbBBBBBBBBbKK         ','        KKKBBBBKKK           ','      KKbBBBKbBBBbKK         ','     KbBBBLKKBLLBBBbK        ','    KbBBBL   LBLLBBBbK       ','   KbBBL     L   LBBBbK      ','   KBLL    gggg    LLBK      ','   KBL   gg    gg   LBK      ','    K   gg      gg   K       ','       KK        KK          ','      KBBK      KBBK         ','     KBBbK      KbBBK        ','    KBLLK        KLLBK       ','   KBBB            BBBK       ','  KBB              BBBK      ','  KB                BK       ','   K                K        ','                              '
      ],[
        '            gggg            ','          gggggggg          ','         gg      gg         ','        gg gggggg gg        ','          gg  gg             ','             gg              ','       KKKKKKKKKKKK          ','     KKbbbbbbbbbbbbKK        ','    KbBBBBBBBBBBBBBBbK       ','   KbBBLLLwwwwwwLLBBBbK      ','   KbBLLwBBwwBBwLLBbbK       ','   KbBLLwBBwwBBwLLBbbK       ','    KbBBLLLwwwwLLLBBbK       ','     KbBBBBBBBBBBBBbK        ','      KKbBBBBBBBBbKK         ','        KKKBBBBKKK           ','     KKbBBBKbBBBBbKK         ','    KbBBBLKKBLLLBBBbK        ','   KbBBBL    LBBLLBBBbK      ','  KbBBL     g    LBBBbK      ','  KBLL    gg gg    LLBK       ','  KBL   gg     gg   LBK       ','   K   gg       gg   K        ','      KK         KK          ','     KBBK       KBBK         ','    KBBbK       KbBBK        ','   KBLLK         KLLBK       ','  KBBB             BBBK       ','  KBB               BBK      ','  KB                 BK       ','   K                 K        ','                              '
      ]
    ];
    const map=maps[fi%2].map(row=>row.trimEnd());
    this._blit(cc,map,pal,0,0,S);
    // El núcleo es una brasa mate que pulsa despacio, sin tapar la máscara.
    cc.globalAlpha=0.42+Math.sin(fi*Math.PI)*0.12;cc.fillStyle=info.glow||'#bd8067';
    cc.fillRect(13*S,12*S,2*S,2*S);cc.globalAlpha=1;
    if(dir==='west'){const f=this._canvas(cv.width,cv.height),fc=f.getContext('2d');fc.imageSmoothingEnabled=false;fc.save();fc.translate(cv.width,0);fc.scale(-1,1);fc.drawImage(cv,0,0);fc.restore();return f;}
    return cv;
  },

  // GUARDIÁN — coloso de piedra bajo y ancho
  _buildGuardian(dir, fi, emotion){
    const W = 32, H = 28, S = 2;
    const cv = this._canvas(W*S, H*S);
    const cc = cv.getContext('2d');
    cc.imageSmoothingEnabled = false;
    const info = EMOTION_INFO[emotion] || EMOTION_INFO.ira;
    const pal = {
      'K':'#0c0805', 'd':'#2a201a', 's':'#3a2a1f', 'S':'#5a4232',
      'L':'#7a6248', 'h':'#1a0805', 'r':'#a9634d', 'R':'#c18b6c',
      'm':'#3a4a2a', 'M':'#5a6a3a', 'g':info.glow,
    };
    const sway = fi === 0 ? 0 : 1;
    const map = [
      '                                ',
      '                                ',
      '                                ',
      '         KKKKKKKKKKKKK          ',
      '      KKSSSSSSSSSSSSSSKK        ',
      '    KKSSLLLLLLLLLLLLLLSSKK      ',
      '   KSSLLdsssssssssssssLLSSK     ',
      '  KSSLdssSSSSSSSSSSSSSsdLLSSK   ',
      '  KSLdSSSSSSSSSSSSSSSSSSdLSSK   ',
      '  KSLdSSSSShrrSSSSSShrrSSdLSSK  ',
      '  KSLdSSSShrrRrSSSShrrRrSdLSSK  ',
      '  KSLdSSSSShrrrSSSSShrrrSdLSSK  ',
      '  KSLdSSSSSSSSSSSSSSSSSSSdLSSK  ',
      '  KSSLdSSSSSSSSKKKKSSSSSSdLSSK  ',
      '   KSSLLdSSSSSSSSKKKKSSSdLLSSK   ',
      '    KKSSSLLLLLLLLLLLLLLLSSKK     ',
      '       KSSSSSSSSSSSSSSSSK       ',
      '     KKSSSSSSSSSSSSSSSSSSKK     ',
      '    KSSLLLLSSSSSSSSSSSSLLLLSSK   ',
      '   KSSLdSSMmmLLSSSSSSLLmmMSSdLSSK',
      '   KSLdSSSSMmLLSSSSSSLLmMSSSSdLSSK',
      '   KSLdSSSSSSSSSSSSSSSSSSSSSSdLSSK',
      '   KSLdSSSSSSSSSSSSSSSSSSSSSSdLSSK',
      '    KSSLdSSSSSSSSSSSSSSSSSSdLSSK  ',
      '     KSSLLdSSSSSSSSSSSSSSdLLSSK   ',
      '      KKSSLLddsssssssssddLLSSK    ',
      '        KKSSSLLLLLLLLLLSSSKK      ',
      '          KKSSSSSSSSSSKK         ',
    ];
    this._blit(cc, map, pal, sway, 0, S);
    cc.globalAlpha = 0.10;
    cc.fillStyle = info.glow;
    cc.beginPath();
    cc.arc(W*S/2, H*S*0.9, 30, 0, Math.PI*2);
    cc.fill();
    cc.globalAlpha = 1;
    if(dir === 'west'){
      const f = this._canvas(W*S, H*S);
      const fc = f.getContext('2d');
      fc.imageSmoothingEnabled = false;
      fc.save(); fc.translate(W*S, 0); fc.scale(-1, 1);
      fc.drawImage(cv, 0, 0); fc.restore();
      return f;
    }
    return cv;
  },

  // ESPEJO ROTO — relicario astillado: núcleo oscuro, máscara reflejada
  // y dos fragmentos laterales que cambian de lugar entre poses.
  _buildEspejo(dir, fi, emotion){
    const W=30,H=36,S=2,cv=this._canvas(W*S,H*S),cc=cv.getContext('2d');
    cc.imageSmoothingEnabled=false;
    const info=EMOTION_INFO[emotion]||EMOTION_INFO.miedo;
    const pal={K:'#10141a',d:'#242d38',p:'#35424f',P:'#506370',l:'#718186',L:'#a0a49e',w:'#d0c8b8',W:'#e0d5bf',c:'#9babb0',g:'#85889c',r:'#87716f'};
    const maps=[
      [
        '              KKKK              ','            KKPppPPK             ','          KKPpLLLppPK            ','         KPpLccccLppPK           ','        KPpLccWWccLppPK          ','       KPpLccWKKWccLppPK         ','        KpLLccWWccLLpK           ','         KppLLLLLLppK            ','          KKppppppKK             ','         KddK    KddK             ','        KddK      KddK            ','       KddK        KddK           ','      KddK          KddK          ','     KPPKKK        KKKPPK         ','    KpPLLLpK      KpLLLPpK        ','   KpPLcWWLpK    KpLWccLPpK       ','  KpPLccWWLpK    KpLWccLPpK       ',' KpPLccWWLLPK    KPLLccLPpK       ',' KpPLLLcccPPK    KPPcccLPpK       ','  KppPLLLppK      KppLLLPK         ','   KKKddK            KddKKK        ','      KdK            KdK           ','      KPK            KPK           ','     KPpPK          KPPpK          ','    KPpLLpPK        KPpLLpK         ','   KPpLWWLpPK      KPpLWpLPPK       ','  KPpLccLPpPK      KPPcLLPppK       ','   KPpLLPpPK        KPPPLpK          ','    KPPpPK            KPPpK           ','     KK                KK             ','    KPPK              KPPK            ','   KPpPK              KPpPK           ','    KPK                KPK             ','    KK                  KK              ','                                    ','                                    '
      ],[
        '            KKKK                ','          KKPppPPK               ','        KKPpLLLppPK              ','       KPpLccccLppPK             ','      KPpLccWWccLppPK            ','     KPpLccWKKWccLppPK           ','      KpLLccWWccLLpK             ','       KppLLLLLLppK              ','        KKppppppKK               ','       KddK    KddK                ','      KddK      KddK               ','     KddK        KddK              ','    KddK          KddK             ','   KPPKKK        KKKPPK            ','  KpPLLLpK      KpLLLPpK           ',' KpPLcWWLpK    KpLWccLPpK          ','KpPLccWWLpK    KpLWccLPpK          ','KpPLccWWLLPK    KPLLccLPpK          ',' KpPLLLcccPPK    KPPcccLPpK         ','  KppPLLLppK      KppLLLPK           ','   KKKddK            KddKKK          ','      KdK            KdK             ','      KPK            KPK             ','     KPpPK          KPPpK            ','    KPpLLpPK        KPpLLpK           ','   KPpLWWLpPK      KPPcWWLpPK         ','  KPpLccLPpPK      KPPcLLPppK          ','   KPpLLPpPK        KPPPLpK            ','    KPPpPK            KPPpK             ','     KK                KK               ','    KPPK              KPPK              ','   KPpPK              KPpPK             ','    KPK                KPK               ','    KK                  KK                ','                                      ','                                      '
      ]
    ];
    const map=maps[fi%2].map(row=>row.trimEnd());this._blit(cc,map,pal,0,0,S);
    // Fisura central, similar a una unión reparada con cinta antigua.
    cc.globalAlpha=0.58;cc.strokeStyle='#c2a66a';cc.lineWidth=1;cc.beginPath();cc.moveTo(14*S,8*S);cc.lineTo(12*S,14*S);cc.lineTo(15*S,19*S);cc.lineTo(13*S,25*S);cc.stroke();cc.globalAlpha=1;
    if(dir==='west'){const f=this._canvas(cv.width,cv.height),fc=f.getContext('2d');fc.imageSmoothingEnabled=false;fc.save();fc.translate(cv.width,0);fc.scale(-1,1);fc.drawImage(cv,0,0);fc.restore();return f;}
    return cv;
  },

  // LA VOZ ORIGINAL — figura coronada
  _buildFinal(dir, fi, emotion){
    const W = 28, H = 36, S = 2;
    const cv = this._canvas(W*S, H*S);
    const cc = cv.getContext('2d');
    cc.imageSmoothingEnabled = false;
    const info = EMOTION_INFO[emotion] || EMOTION_INFO.ira;
    const pal = {
      'K':'#0a0814', 'd':'#1a1428', 'D':'#2a1f3a', 'l':'#3d3050',
      'y':'#c2a66a', 'Y':'#c3ab78', 'w':'#d8d0bd', 'r':'#a9634d',
      'b':'#5c7880', 'p':'#716c89', 'g':'#66775d', 'a':info.glow,
    };
    const crownPulse = fi === 0 ? 0 : (fi === 1 ? 1 : 2);
    const map = [
      '                            ',
      '           yyyyyy           ',
      '          yYYYYYYy          ',
      '         yYYYYYYYYy         ',
      '        yYYyyyyyYYYy        ',
      '       yYYYyKKKyYYYYy       ',
      '       yYYyKKKKKyYYYYy      ',
      '       yyKKKKKKKKyy        ',
      '         KKKKKKKK          ',
      '        KKDDDDDDDDK         ',
      '      KKDDDDDDDDDDDDK       ',
      '     KDDDllllDDDDllllDK     ',
      '    KDDllwwllDDllwwllDDK    ',
      '    KDlwwlllDDlllwwlDDK    ',
      '     KDlwwDDDDDDwwlDK      ',
      '      KDDllllDDllllDDK      ',
      '       KDDDDDDDDDDDK       ',
      '        KDDDDDDDDDK        ',
      '         KDlDDlDK          ',
      '          KDlDK            ',
      '           KDk             ',
      '      KDDDDDDDDDDK         ',
      '     KDDllllllllDDK        ',
      '    KDDlllllDDllllllDDK    ',
      '    KDlldddlllllldddllDK   ',
      '    KDlldddlllllllldddDK   ',
      '     KDlldDDllllllDDllDK   ',
      '      KDlDDDDDDDDDDlDK    ',
      '       KDDDDDDDDDDDK      ',
      '      KDDllllllllllDDK    ',
      '      KDlldddddddddllDK   ',
      '       KDllddddddddllDK   ',
      '        KDlldddddllDK     ',
      '         KDDlDDlDK        ',
      '          KDDDDK         ',
      '           KDK           ',
    ];
    this._blit(cc, map, pal, 0, 0, S);
    const haloR = 18 + crownPulse * 4;
    cc.globalAlpha = 0.35 + crownPulse * 0.1;
    cc.strokeStyle = '#c2a66a';
    cc.lineWidth = 2;
    cc.beginPath();
    cc.arc(W*S/2, 6*S, haloR, 0, Math.PI*2);
    cc.stroke();
    cc.globalAlpha = 1;
    cc.globalAlpha = 0.12;
    cc.fillStyle = info.glow;
    cc.beginPath();
    cc.arc(W*S/2, H*S*0.55, 26, 0, Math.PI*2);
    cc.fill();
    cc.globalAlpha = 1;
    if(dir === 'west'){
      const f = this._canvas(W*S, H*S);
      const fc = f.getContext('2d');
      fc.imageSmoothingEnabled = false;
      fc.save(); fc.translate(W*S, 0); fc.scale(-1, 1);
      fc.drawImage(cv, 0, 0); fc.restore();
      return f;
    }
    return cv;
  },

  get(type, dir, fi, emotion){
    const key = `${type}|${dir}|${fi}|${emotion}`;
    if(this.cache[key]) return this.cache[key];
    let cv;
    if(type === 'menor')    cv = this._buildEcoMenor(dir, fi, emotion);
    else if(type === 'guardian') cv = this._buildGuardian(dir, fi, emotion);
    else if(type === 'espejo')   cv = this._buildEspejo(dir, fi, emotion);
    else if(type === 'final')    cv = this._buildFinal(dir, fi, emotion);
    if(cv) this.cache[key] = cv;
    return cv;
  },
};
