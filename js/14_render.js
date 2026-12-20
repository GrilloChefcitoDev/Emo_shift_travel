/* ============================================================
   EMO-SHIFT TRAVEL v5.0 — MÓDULO 14: RENDERIZADO
   Módulo separado desde index3.html (código original intacto)
   ============================================================ */
"use strict";
// ============================================================
// MÓDULO 14: RENDERIZADO
// ============================================================
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

// Mezcla dos colores hex (#rrggbb) y devuelve rgb() interpolado (t=0..1). Base de todas las transiciones de emoción.
function lerpColor(c1, c2, t){
  const p1 = hexToRgb(c1), p2 = hexToRgb(c2);
  return `rgb(${Math.round(p1.r+(p2.r-p1.r)*t)},${Math.round(p1.g+(p2.g-p1.g)*t)},${Math.round(p1.b+(p2.b-p1.b)*t)})`;
}
// Convierte "#rrggbb" a {r,g,b}.
function hexToRgb(h){
  // lerpColor también se usa sobre colores ya mezclados en formato rgb().
  // Antes parseInt empezaba en "rg", devolvía NaN y Canvas conservaba el
  // fillStyle previo: fachadas enteras heredaban por accidente el color de luz.
  const rgb=String(h).match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if(rgb) return {r:Number(rgb[1]),g:Number(rgb[2]),b:Number(rgb[3])};
  h = h.replace('#','');
  return { r:parseInt(h.slice(0,2),16), g:parseInt(h.slice(2,4),16), b:parseInt(h.slice(4,6),16) };
}
// Convierte "#rrggbb" + alpha a "rgba(...)".
function hexToRgba(h, a){
  const c = hexToRgb(h);
  return `rgba(${c.r},${c.g},${c.b},${a})`;
}
// Dibuja y rellena un rectángulo redondeado (usado por el tren y paneles).
function roundRectFill(c, x, y, w, h, r){
  c.beginPath();
  c.moveTo(x+r, y);
  c.arcTo(x+w, y, x+w, y+h, r);
  c.arcTo(x+w, y+h, x, y+h, r);
  c.arcTo(x, y+h, x, y, r);
  c.arcTo(x, y, x+w, y, r);
  c.closePath();
  c.fill();
}

// Pseudoazar entero estable para que la arquitectura no parpadee ni cambie al mover cámara.
function cityRand(seed, salt){
  let n = Math.imul((seed|0) ^ Math.imul((salt|0)+1, 0x45d9f3b), 0x27d4eb2d);
  n ^= n >>> 15; n = Math.imul(n, 0x85ebca6b); n ^= n >>> 13;
  return (n >>> 0) / 4294967295;
}

// Distritos con lectura propia, construidos con bloques discretos para conservar pixel-art.
function cityDistrict(world){
  const districts = {
    1:{wall:'#4d3d40',wall2:'#362f33',roof:'#80675b',lit:'#cfad79',cool:'#82999a',plant:'#71805d',motif:'station'},
    2:{wall:'#3f5657',wall2:'#34494d',roof:'#789087',lit:'#d1b67c',cool:'#8bb0a6',plant:'#81936a',motif:'canal'},
    3:{wall:'#51444e',wall2:'#413945',roof:'#8a6960',lit:'#ceb17d',cool:'#98a4a0',plant:'#697b64',motif:'archive'},
    4:{wall:'#4c5547',wall2:'#3b473e',roof:'#938364',lit:'#d7bd83',cool:'#a0b1a0',plant:'#82976c',motif:'rooftop'},
    5:{wall:'#504b5a',wall2:'#403e4b',roof:'#887c91',lit:'#d2bb89',cool:'#9aa9ad',plant:'#76856e',motif:'memory'}
  };
  return districts[world] || districts[1];
}

function drawCityBackdrop(camX, camY, cFar, cMid, info, reduce, world){
  const D = cityDistrict(world), W = CFG.VIEW_W, H = CFG.VIEW_H;
  const farWall = lerpColor(D.wall2,cFar,.52), midWall = lerpColor(D.wall,cMid,.30);
  const deep = lerpColor('#171b23',cFar,.36), roof = lerpColor(D.roof,cMid,.34);
  const warm = lerpColor(D.lit,info.glow,.18), cool = lerpColor(D.cool,info.accent,.14);
  const plant = lerpColor(D.plant,info.accent,.12);

  // Cielo con estrellas sutiles y silueta pixelada de luna y nubes bajas; colores planos, no bloom.
  const cloud=lerpColor(D.wall2,cFar,.22), moon=lerpColor(D.lit,info.glow,.12);
  if(!reduce){
    for(let s=0;s<22;s++){
      const sx=((cityRand(s,91)*W) - (camX*0.012)) % W;
      const drawSx = sx < 0 ? sx + W : sx;
      const sy=18+Math.floor(cityRand(s,92)*(H*0.32));
      const tw=0.22+Math.sin(Game.time*0.035+s*1.7)*0.16;
      ctx.fillStyle=s%4===0?cool:moon;
      ctx.globalAlpha=Math.max(0.08,tw);
      ctx.fillRect(Math.round(drawSx),sy,s%5===0?2:1,s%5===0?2:1);
    }
    ctx.globalAlpha=1;
  }
  const cloudOffset=-((camX*.035)%318);
  ctx.fillStyle=cloud;ctx.globalAlpha=.48;
  for(let i=-1;i<Math.ceil(W/318)+2;i++){
    const x=cloudOffset+i*318, y=70+Math.floor(cityRand(i+Math.floor(camX*.035/318),41)*54)-camY*.02;
    ctx.fillRect(x+8,y+7,38,5);ctx.fillRect(x+18,y+2,30,5);ctx.fillRect(x+27,y-3,22,5);ctx.fillRect(x+44,y+7,28,5);
    ctx.fillRect(x+71,y+10,14,3);
  }
  ctx.globalAlpha=1;
  const moonOffset=-((camX*.045)%518), moonX=moonOffset+610, moonY=72-camY*.02;
  ctx.fillStyle=deep;ctx.fillRect(moonX-4,moonY-4,34,34);
  ctx.fillStyle=moon;ctx.fillRect(moonX,moonY,26,26);ctx.fillRect(moonX-3,moonY+6,3,14);ctx.fillRect(moonX+26,moonY+5,3,15);
  ctx.fillStyle=cloud;ctx.fillRect(moonX+8,moonY+3,7,9);ctx.fillRect(moonX+17,moonY+13,6,9);
  ctx.fillStyle=warm;ctx.fillRect(moonX+5,moonY+18,4,3);

  // Lejano: barrio de techos escalonados y ventanas aisladas contra la bóveda.
  const farStep=146, farPar=.075, farOffset=-((camX*farPar)%farStep), farStart=Math.floor(camX*farPar/farStep)-1;
  for(let i=0;i<Math.ceil(W/farStep)+3;i++){
    const seed=farStart+i, x=farOffset+i*farStep, width=91+Math.floor(cityRand(seed,1)*43);
    const top=78+Math.floor(cityRand(seed,2)*162)-camY*.025, base=H*.77-camY*.045;
    ctx.fillStyle=deep; ctx.fillRect(x-3,top-5,width+6,base-top+8);
    ctx.fillStyle=cityRand(seed,3)>.5?farWall:cFar; ctx.fillRect(x,top,width,base-top);
    // cornisa y escalones de azotea
    ctx.fillStyle=roof; ctx.fillRect(x-2,top,width+4,4);
    const stepW=12+Math.floor(cityRand(seed,4)*25);
    ctx.fillStyle=farWall; ctx.fillRect(x+width*.55,top-7,stepW,7);
    // ventanas encendidas con distribución irregular y colores de papel/agua.
    for(let wy=top+13,row=0;wy<base-18;wy+=19,row++) for(let wx=x+9,col=0;wx<x+width-8;wx+=17,col++){
      const r=cityRand(seed+row*11,col+8);
      if(r>.48){
        ctx.fillStyle=r>.88?cool:warm; ctx.globalAlpha=reduce?.36:.53;
        ctx.fillRect(wx,wy,6,8); ctx.fillStyle=deep; ctx.globalAlpha=.52;
        ctx.fillRect(wx+2,wy+1,1,6);
      } else if(r>.36){ctx.fillStyle=deep;ctx.globalAlpha=.78;ctx.fillRect(wx,wy,6,8);}
    }
    ctx.globalAlpha=1;
    // Surtidores, antenas o tinacos: pequeñas siluetas que rompen el techo plano.
    const kind=Math.floor(cityRand(seed,6)*4), ox=x+Math.floor(cityRand(seed,7)*(width-20));
    ctx.fillStyle=roof;
    if(kind===0){ctx.fillRect(ox,top-13,3,13);ctx.fillRect(ox-5,top-12,13,2);ctx.fillRect(ox+6,top-18,2,7);}
    else if(kind===1){ctx.fillRect(ox,top-11,19,10);ctx.fillStyle=farWall;ctx.fillRect(ox+3,top-8,13,5);ctx.fillStyle=roof;ctx.fillRect(ox+2,top-13,15,3);}
    else if(kind===2){ctx.fillRect(ox,top-8,22,8);ctx.fillStyle=warm;ctx.globalAlpha=.58;ctx.fillRect(ox+4,top-6,3,3);ctx.fillRect(ox+12,top-6,3,3);ctx.globalAlpha=1;}
    else {ctx.fillRect(ox,top-6,2,6);ctx.fillRect(ox-4,top-9,10,3);ctx.fillStyle=plant;ctx.fillRect(ox+7,top-3,8,3);ctx.fillRect(ox+9,top-7,4,4);}
  }

  // Hitos de distrito en pixel art: el mismo lenguaje de contorno y material,
  // con una silueta distinta que ayuda a recordar cada zona.
  const landmarkX=470-((camX*.11)%1200),landmarkY=116-camY*.03;
  ctx.fillStyle=deep;ctx.fillRect(landmarkX-3,landmarkY-3,68,42);
  ctx.fillStyle=roof;ctx.fillRect(landmarkX,landmarkY,62,35);
  if(D.motif==='station'){
    ctx.fillStyle=deep;ctx.fillRect(landmarkX+4,landmarkY+4,54,25);
    ctx.fillStyle=warm;ctx.fillRect(landmarkX+8,landmarkY+8,11,11);
    ctx.fillStyle=deep;ctx.fillRect(landmarkX+10,landmarkY+10,7,7);
    ctx.fillStyle=cool;ctx.fillRect(landmarkX+25,landmarkY+9,27,3);ctx.fillRect(landmarkX+25,landmarkY+16,20,2);
    ctx.fillStyle=roof;ctx.fillRect(landmarkX+29,landmarkY+35,3,12);ctx.fillRect(landmarkX+48,landmarkY+35,3,12);
  }else if(D.motif==='canal'){
    ctx.fillStyle=deep;ctx.fillRect(landmarkX+4,landmarkY+7,54,22);ctx.fillRect(landmarkX+8,landmarkY+11,46,14);
    ctx.fillStyle=cool;ctx.fillRect(landmarkX+10,landmarkY+17,42,3);ctx.fillRect(landmarkX+15,landmarkY+22,31,2);
    ctx.fillStyle=roof;ctx.fillRect(landmarkX+1,landmarkY+30,60,4);
  }else if(D.motif==='archive'){
    ctx.fillStyle=deep;ctx.fillRect(landmarkX+7,landmarkY+5,48,25);
    for(let i=0;i<4;i++){ctx.fillStyle=i%2?cool:warm;ctx.fillRect(landmarkX+11+i*11,landmarkY+9,6,17);ctx.fillStyle=deep;ctx.fillRect(landmarkX+12+i*11,landmarkY+12,4,1);ctx.fillRect(landmarkX+12+i*11,landmarkY+18,4,1);}
  }else if(D.motif==='rooftop'){
    ctx.fillStyle=plant;ctx.fillRect(landmarkX+8,landmarkY+12,8,14);ctx.fillRect(landmarkX+19,landmarkY+7,8,19);ctx.fillRect(landmarkX+32,landmarkY+10,8,16);ctx.fillRect(landmarkX+44,landmarkY+5,8,21);
    ctx.fillStyle=deep;ctx.fillRect(landmarkX+6,landmarkY+27,48,4);
  }else{
    ctx.fillStyle=deep;ctx.fillRect(landmarkX+9,landmarkY+7,44,22);
    ctx.fillStyle=warm;ctx.fillRect(landmarkX+14,landmarkY+11,7,12);ctx.fillRect(landmarkX+26,landmarkY+8,8,15);ctx.fillRect(landmarkX+39,landmarkY+13,8,10);
    ctx.fillStyle=cool;ctx.fillRect(landmarkX+18,landmarkY+30,26,2);
  }

  // Capa media: fachadas de barrio con balcones, toldos, tubos y plantas.
  const midStep=196, midPar=.205, midOffset=-((camX*midPar)%midStep), midStart=Math.floor(camX*midPar/midStep)-1;
  for(let i=0;i<Math.ceil(W/midStep)+3;i++){
    const seed=midStart+i, x=midOffset+i*midStep, width=132+Math.floor(cityRand(seed,21)*55);
    const top=238+Math.floor(cityRand(seed,22)*82)-camY*.055, base=H*.91-camY*.07;
    ctx.fillStyle=deep;ctx.fillRect(x-4,top-4,width+8,base-top+5);
    ctx.fillStyle=cityRand(seed,23)>.5?midWall:lerpColor(midWall,D.wall2,.28);ctx.fillRect(x,top,width,base-top);
    ctx.fillStyle=roof;ctx.fillRect(x-3,top,width+6,5);ctx.fillRect(x+7,top+6,width-14,2);
    const columns=Math.max(3,Math.floor((width-26)/28));
    for(let row=0,wy=top+18;wy<base-26;row++,wy+=35){
      for(let col=0;col<columns;col++){
        const wx=x+12+col*28, lit=cityRand(seed+row*7,col+31);
        ctx.fillStyle=deep;ctx.fillRect(wx-2,wy-2,17,22);
        ctx.fillStyle=lit>.62?(lit>.9?cool:warm):lerpColor(midWall,deep,.5);ctx.fillRect(wx,wy,13,17);
        ctx.fillStyle=deep;ctx.fillRect(wx+5,wy,2,17);ctx.fillRect(wx,wy+8,13,2);
        if((col+row+seed)%3===0){ctx.fillStyle=roof;ctx.fillRect(wx-3,wy+18,19,3);}
      }
    }
    // Detalle variable de barrio: balcón, toldo o escalera de servicio.
    const detail=Math.floor(cityRand(seed,24)*3), dx=x+14+Math.floor(cityRand(seed,25)*(width-55)), dy=top+69;
    ctx.fillStyle=deep;
    if(detail===0){ctx.fillRect(dx,dy,37,3);ctx.fillRect(dx+2,dy+3,2,13);ctx.fillRect(dx+33,dy+3,2,13);ctx.fillRect(dx+2,dy+8,33,2);}
    else if(detail===1){ctx.fillRect(dx,dy,42,4);ctx.fillStyle=roof;ctx.fillRect(dx-3,dy-4,48,4);ctx.fillStyle=warm;ctx.globalAlpha=.4;ctx.fillRect(dx+5,dy+2,5,9);ctx.fillRect(dx+21,dy+2,5,9);ctx.globalAlpha=1;}
    else {ctx.fillRect(dx,top+12,2,base-top-20);ctx.fillRect(dx+14,top+12,2,base-top-20);for(let sy=top+22;sy<base-20;sy+=18)ctx.fillRect(dx,sy,16,2);}
    // Plantas rectangulares pequeñas en balcones, no partículas sueltas sin anclaje.
    if(cityRand(seed,27)>.42){ctx.fillStyle=deep;ctx.fillRect(x+width-31,base-40,25,4);ctx.fillStyle=plant;ctx.fillRect(x+width-28,base-49,5,9);ctx.fillRect(x+width-19,base-46,6,6);ctx.fillRect(x+width-10,base-51,5,11);}

    // Rasgo de identidad por distrito: un lugar reconocible en cada grupo de manzanas.
    if(D.motif==='station' && seed%3===0){
      const sx=x+Math.floor(width*.48), sy=top+13;
      ctx.fillStyle=deep;ctx.fillRect(sx,sy,34,19);ctx.fillStyle=roof;ctx.fillRect(sx-2,sy-3,38,3);
      ctx.fillStyle=warm;ctx.fillRect(sx+4,sy+4,3,3);ctx.fillRect(sx+10,sy+4,18,2);ctx.fillRect(sx+10,sy+9,14,2);
    } else if(D.motif==='canal' && seed%3===1){
      // Canaletas y toldos de madera de una calle próxima al agua.
      const sx=x+Math.floor(width*.64);ctx.fillStyle=deep;ctx.fillRect(sx,top+7,3,base-top-12);
      ctx.fillStyle=cool;ctx.globalAlpha=.75;ctx.fillRect(sx+4,top+77,29,4);ctx.fillRect(sx+7,top+81,4,9);ctx.fillRect(sx+27,top+81,4,9);ctx.globalAlpha=1;
    } else if(D.motif==='archive' && seed%3===2){
      // Anuncios y archivadores iluminados: rectángulos que evocan recuerdos sin texto ilegible.
      const sx=x+Math.floor(width*.38),sy=top+13;ctx.fillStyle=deep;ctx.fillRect(sx,sy,23,27);
      ctx.fillStyle=roof;ctx.fillRect(sx+3,sy+4,17,2);ctx.fillRect(sx+3,sy+10,12,2);ctx.fillRect(sx+3,sy+16,15,2);
      ctx.fillStyle=warm;ctx.fillRect(sx+16,sy+22,4,3);
    } else if(D.motif==='rooftop' && seed%3===0){
      // Jardineras de azotea y pequeñas estructuras de cultivo.
      const sx=x+Math.floor(width*.55),sy=top+10;ctx.fillStyle=roof;ctx.fillRect(sx,sy+14,40,5);
      ctx.fillStyle=plant;ctx.fillRect(sx+4,sy+7,5,8);ctx.fillRect(sx+13,sy+2,5,13);ctx.fillRect(sx+24,sy+6,5,9);ctx.fillRect(sx+33,sy+4,4,11);
      ctx.fillStyle=deep;ctx.fillRect(sx+2,sy+19,3,8);ctx.fillRect(sx+35,sy+19,3,8);
    } else if(D.motif==='memory' && seed%3===1){
      // Papeles y cintas sujetos a los cables del viejo barrio, nunca texto flotante.
      const sx=x+Math.floor(width*.48),sy=top+17;ctx.fillStyle=roof;ctx.fillRect(sx,sy,2,30);ctx.fillRect(sx+28,sy,2,30);
      ctx.fillStyle=warm;ctx.globalAlpha=.8;ctx.fillRect(sx+4,sy+5,8,10);ctx.fillRect(sx+17,sy+11,7,9);ctx.globalAlpha=1;
    }

    // Faroles de pared y canaletas dan escala humana a las fachadas.
    if(seed%2===0){
      const lx=x+width-8,ly=top+Math.min(118,Math.max(42,(base-top)*.52));
      ctx.fillStyle=deep;ctx.fillRect(lx-4,ly,8,3);ctx.fillRect(lx,ly+3,2,4);
      ctx.fillStyle=warm;ctx.globalAlpha=.82;ctx.fillRect(lx-2,ly+6,5,5);ctx.fillRect(lx-1,ly+11,3,2);ctx.globalAlpha=1;
    }
  }

  // Cables de tranvía y guirnaldas de calle, visibles pero detrás de las fachadas.
  ctx.fillStyle=lerpColor('#292d35',cMid,.34);ctx.globalAlpha=.62;
  const cableY=156-camY*.035, cableOffset=-((camX*.12)%232);
  for(let i=-1;i<Math.ceil(W/232)+2;i++){
    const x=cableOffset+i*232;
    ctx.fillRect(x,cableY,2,15);ctx.fillRect(x+230,cableY,2,15);
    for(let k=0;k<8;k++)ctx.fillRect(x+4+k*29,cableY+Math.round(Math.sin(k/7*Math.PI)*5)+8,29,1);
  }
  ctx.globalAlpha=1;

  // Puente de tranvía con pilares cuadrados y silueta ocasional de tren lejano.
  const deckY=H*.73-camY*.08;
  if(!reduce && (world===1 || world===3 || world===5)){
    const trainSpan = W + 360;
    const tx = ((Game.time * 0.75 - camX * 0.16) % trainSpan) - 180;
    const drawTx = tx < -180 ? tx + trainSpan : tx;
    ctx.fillStyle = deep;
    ctx.fillRect(drawTx, deckY - 16, 128, 16);
    ctx.fillStyle = roof;
    ctx.fillRect(drawTx + 2, deckY - 16, 124, 2);
    ctx.fillStyle = warm;
    ctx.globalAlpha = 0.65;
    for(let c=0;c<4;c++){
      ctx.fillRect(drawTx + 8 + c*30, deckY - 11, 20, 5);
      ctx.fillStyle = deep;
      ctx.fillRect(drawTx + 17 + c*30, deckY - 11, 2, 5);
      ctx.fillStyle = warm;
    }
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle=lerpColor(D.wall2,cMid,.45);ctx.fillRect(0,deckY,W,8);ctx.fillStyle=roof;ctx.fillRect(0,deckY,W,2);
  const pierStep=228, pierOffset=-((camX*.29)%pierStep);
  for(let i=-1;i<Math.ceil(W/pierStep)+2;i++){
    const x=pierOffset+i*pierStep;
    ctx.fillStyle=deep;ctx.fillRect(x+8,deckY+8,21,H-deckY-8);
    ctx.fillStyle=lerpColor(D.wall,cMid,.37);ctx.fillRect(x+11,deckY+8,4,H-deckY-8);
    ctx.fillStyle=roof;ctx.fillRect(x,deckY+5,46,4);
    ctx.fillStyle=deep;ctx.fillRect(x+4,deckY+19,36,3);
  }

  // Anima solo luces cálidas pequeñas; el fondo sigue siendo estable con efectos reducidos.
  if(!reduce){
    for(let i=0;i<4;i++){
      const x=((i*241+Game.time*.22)%(W+20))-10, y=206+((i*67)%157)-camY*.025;
      ctx.fillStyle=i%2?cool:warm;ctx.globalAlpha=.34+Math.sin(Game.time*.025+i)*.12;ctx.fillRect(x,y,3,2);
    }
  }
  ctx.globalAlpha=1;
}

// Fondo urbano de varias capas, con arquitectura pixelada determinista y atmósfera por emoción.
function drawBackground(){
  const em=Player.emotion, info=SCENE_PALETTE[em]||SCENE_PALETTE.neutral;
  const prev=SCENE_PALETTE[Player.prevEmotion]||SCENE_PALETTE.neutral, blend=Player.emotionBlend;
  const skyTop=lerpColor(prev.skyTop,info.skyTop,blend), skyBot=lerpColor(prev.skyBot,info.skyBot,blend);
  ctx.fillStyle=skyTop;ctx.fillRect(0,0,CFG.VIEW_W,CFG.VIEW_H);
  // Franja de atmósfera plana: separa el cielo de los tejados sin degradado.
  ctx.fillStyle=lerpColor(skyBot,info.parallaxFar,.5);ctx.fillRect(0,CFG.VIEW_H*.57,CFG.VIEW_W,CFG.VIEW_H*.43);
  const camX=Game.camera.x,camY=Game.camera.y;
  const cFar=lerpColor(prev.parallaxFar,info.parallaxFar,blend), cMid=lerpColor(prev.parallaxMid,info.parallaxMid,blend);
  const world = Game.currentLevel?.world || 1;
  drawCityBackdrop(camX,camY,cFar,cMid,info,Game.settings.reduceFx,world);

  // El clima ambiental (niebla, lluvia tenue y polvo luminoso) ahora vive en
  // 11_particles.js (drawWeatherParticles back/front) con reacción por nivel.

  // Vía y faroles al borde inferior: no pisan plataformas ni la silueta de los personajes.
  const railY=CFG.VIEW_H*.945;
  ctx.fillStyle='rgba(0,0,0,.32)';ctx.fillRect(0,railY,CFG.VIEW_W,CFG.VIEW_H-railY);
  ctx.fillStyle='#161a21';ctx.fillRect(0,railY+6,CFG.VIEW_W,2);ctx.fillRect(0,railY+14,CFG.VIEW_W,2);
  const poleStep=340,poleOffset=-((camX*.55)%poleStep);
  for(let i=-1;i<Math.ceil(CFG.VIEW_W/poleStep)+2;i++){
    const px=poleOffset+i*poleStep;ctx.fillStyle=cMid;ctx.fillRect(px+8,railY-49,4,49);ctx.fillRect(px-6,railY-51,34,4);
    if(!Game.settings.reduceFx){ctx.fillStyle=info.glow;ctx.globalAlpha=.72;ctx.fillRect(px+12,railY-47,8,4);}
  }
  ctx.globalAlpha=1;
}

// Recorre solo los tiles visibles en cámara y los dibuja uno a uno (más el vapor activo de las válvulas).
function drawTiles(){
  if(!Game.currentLevel) return;
  const em = Player.emotion;
  const info = SCENE_PALETTE[em] || SCENE_PALETTE.neutral;
  const data = Game.currentLevel.data;
  const startX = Math.floor(Game.camera.x/CFG.TILE);
  const endX = Math.ceil((Game.camera.x+CFG.VIEW_W)/CFG.TILE);
  const startY = Math.floor(Game.camera.y/CFG.TILE);
  const endY = Math.ceil((Game.camera.y+CFG.VIEW_H)/CFG.TILE);
  for(let ty=Math.max(0,startY); ty<=Math.min(data.length-1,endY); ty++){
    for(let tx=Math.max(0,startX); tx<=Math.min(data[0].length-1,endX); tx++){
      const t = data[ty][tx];
      const st = Game.tileState[ty] && Game.tileState[ty][tx];
      const sx = tx*CFG.TILE - Game.camera.x;
      const sy = ty*CFG.TILE - Game.camera.y;
      drawTile(t, sx, sy, tx, ty, em, info, st);
    }
  }
  for(const key in Game.steamColumns){
    if(!Game.steamColumns[key].active) continue;
    const [tx,ty] = key.split(',').map(Number);
    const sx = tx*CFG.TILE - Game.camera.x;
    const sy = ty*CFG.TILE - Game.camera.y;
    ctx.fillStyle = '#d6d3cc';
    ctx.globalAlpha = 0.35 + Math.sin(Game.time*0.12 + ty*0.5)*0.12;
    ctx.fillRect(sx+4, sy, CFG.TILE-8, CFG.TILE);
    ctx.globalAlpha = 0.55;
    ctx.fillRect(sx+7, sy+2, CFG.TILE-14, CFG.TILE-4);
    ctx.fillStyle = '#d8d0bd';
    ctx.globalAlpha = 0.4;
    ctx.fillRect(sx+CFG.TILE/2-1, sy+CFG.TILE/2-1, 3, 3);
    ctx.globalAlpha = 1;
    if(Game.time%4===0) spawnParticle(sx+CFG.TILE/2+Game.camera.x, sy+CFG.TILE/2+Game.camera.y, '#d4d0c6', {spread:1.2, life:30, size:2, gravity:-0.08, upward:1.2});
  }
}

// Dibuja UN tile según su letra: # suelo (09_world_art), B barrera, W agua, H oculto, ^ viento, V válvula, X pinchos, C checkpoint, D puerta, T/L faroles.
function drawTile(t, sx, sy, tx, ty, em, info, st){
  if(t==='#'){
    // v5.0: suelo pixel-art (tierra + piedras + césped) -> 09_world_art.js
    drawGroundTile(sx, sy, tx, ty, tilePal());
  } else if(t==='B' && st && !st.broken){
    ctx.fillStyle = '#4a2a1a';
    ctx.fillRect(sx, sy, CFG.TILE, CFG.TILE);
    ctx.fillStyle = '#6a3a2a';
    ctx.fillRect(sx+2, sy+2, CFG.TILE-4, CFG.TILE-4);
    ctx.strokeStyle = '#1a0a0a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(sx+4, sy+2); ctx.lineTo(sx+CFG.TILE/2, sy+CFG.TILE/2); ctx.lineTo(sx+CFG.TILE-6, sy+CFG.TILE-2);
    ctx.moveTo(sx+CFG.TILE/2, sy+2); ctx.lineTo(sx+CFG.TILE/2-4, sy+CFG.TILE/2);
    ctx.stroke();
    if(em==='ira'){
      ctx.fillStyle = '#c78c6c';
      ctx.globalAlpha = 0.6 + Math.sin(Game.time*0.1+tx)*0.3;
      ctx.fillRect(sx+CFG.TILE/2-1, sy+CFG.TILE/2-1, 2, 2);
      ctx.globalAlpha = 1;
    }
  } else if(t==='W'){
    ctx.fillStyle = em==='calma' ? '#5c7880' : '#263d50';
    ctx.globalAlpha = em==='calma' ? 0.85 : 0.55;
    ctx.fillRect(sx, sy, CFG.TILE, CFG.TILE);
    ctx.globalAlpha = 1;
    ctx.fillStyle = em==='calma' ? '#789ba8' : '#5c7880';
    for(let i=0;i<CFG.TILE;i+=4){
      const off = Math.sin(Game.time*0.05 + (tx*CFG.TILE+i)*0.1)*1.5;
      ctx.fillRect(sx+i, sy+off, 4, 2);
    }
    if(em==='calma'){
      ctx.fillStyle = '#aab6b2';
      ctx.fillRect(sx, sy, CFG.TILE, 1);
    }
  } else if(t==='H'){
    // v9.3 — revealRadius: la mejora "Visión ampliada" hace que
    // MIEDO revele H tiles en un radio MAYOR alrededor del jugador.
    // Sin mejora, solo se revelan los H cercanos (4 tiles = ~112px).
    // Nivel 1: 8 tiles (~224px). Nivel 2: 14 tiles (~392px).
    // Fuera del radio, se muestra un contorno tenue (como en
    // emociones != miedo). Esto hace que la mejora sea REAL: sin
    // ella, el jugador ve menos; con ella, ve más.
    const revealTiles = 4 + (Game.upgrades.revealRadius || 0) * 5;
    const revealPx = revealTiles * CFG.TILE;
    const distToPlayer = Math.hypot(
      (tx*CFG.TILE + CFG.TILE/2) - (Player.x + Player.w/2),
      (ty*CFG.TILE + CFG.TILE/2) - (Player.y + Player.h/2)
    );
    const inMiedo = em === 'miedo';
    const inReveal = inMiedo && distToPlayer <= revealPx;
    if(inReveal){
      ctx.globalAlpha = 0.7 + Math.sin(Game.time*0.08+tx)*0.2;
      ctx.fillStyle = '#6d6b70';
      ctx.fillRect(sx, sy, CFG.TILE, CFG.TILE);
      ctx.fillStyle = '#9a8ac4';
      ctx.fillRect(sx, sy, CFG.TILE, 3);
      ctx.fillStyle = '#f4e8d0';
      for(let i=0;i<4;i++){
        if((Game.time+i*4)%16<4) ctx.fillRect(sx+i*7+2, sy+CFG.TILE-2, 2, 2);
      }
      // v9.3: pulso visible en el borde del radio de revelado para
      // que el jugador sepa que la mejora está activa.
      if((Game.upgrades.revealRadius || 0) > 0 && Math.abs(distToPlayer - revealPx) < CFG.TILE){
        ctx.globalAlpha = 0.4 + Math.sin(Game.time*0.2)*0.2;
        ctx.fillStyle = '#a8a3b6';
        ctx.fillRect(sx, sy, CFG.TILE, 2);
        ctx.fillRect(sx, sy+CFG.TILE-2, CFG.TILE, 2);
        ctx.globalAlpha = 1;
      }
      ctx.globalAlpha = 1;
    } else if(!inMiedo && st && typeof st.fearFade === 'number' && st.fearFade > 0){
      // v13.24 — GAP B: durante la ventana de release de Miedo
      // (fearReleaseTimer > 0, Miedo ya inactivo), la plataforma H sigue
      // sólida (lo resuelve 08_tiles.js vía isSolidat + fearRelease) pero
      // aquí la dibujamos DESVANECIÉNDOSE con st.fearFade (1 → 0 en 24
      // frames = 400 ms). Sin este bloque el render caía al 'else' de
      // contorno tenue y la plataforma desaparecía visualmente al instante
      // aunque se pudiera pisar 400 ms más — rompía la legibilidad del
      // combo aéreo (el jugador no veía que tenía tiempo de reaccionar).
      const a = st.fearFade;
      ctx.globalAlpha = (0.7 + Math.sin(Game.time*0.08+tx)*0.2) * a;
      ctx.fillStyle = '#6d6b70';
      ctx.fillRect(sx, sy, CFG.TILE, CFG.TILE);
      ctx.globalAlpha = 0.7 * a;
      ctx.fillStyle = '#9a8ac4';
      ctx.fillRect(sx, sy, CFG.TILE, 3);
      ctx.globalAlpha = 1;
    } else {
      // v9.3: fuera del radio en miedo, o cualquier otra emoción:
      // contorno tenue (no se revela el contenido).
      ctx.globalAlpha = inMiedo ? 0.18 : 0.08;
      ctx.strokeStyle = '#9a8ac4';
      ctx.strokeRect(sx+1, sy+1, CFG.TILE-2, CFG.TILE-2);
      ctx.globalAlpha = 1;
      // v13.24 — Agente B (Mejora 2): polvo fino en el borde inferior de
      // las plataformas ocultas de Miedo cuando Miedo está INACTIVO (otra
      // emoción), para que el jugador vea el indicio en visión periférica.
      // Color mineral sutil (ocre/carbón), NO brillante, NO glow.
      // 3-4 partículas deterministas (sembradas por tx,ty) con deriva y
      // parpadeo muy suaves para que se lean como polvo reposado, no glow.
      if(!inMiedo){
        const dustColors = ['#8a7458', '#3a342a', '#7a6248']; // ocre / carbón / ocre oscuro
        const n = 3 + Math.floor(cityRand(tx*131 + ty*17, 7) * 2);   // 3 o 4
        for(let i=0;i<n;i++){
          const r1 = cityRand(tx*131 + ty*17 + i*3, 11);
          const r2 = cityRand(tx*71  + ty*29 + i*5, 13);
          const px = sx + 3 + r1 * (CFG.TILE - 6);
          const drift = Math.sin(Game.time*0.06 + (tx+ty+i)*1.7) * 1.2;
          const py = sy + CFG.TILE - 1 + r2 * 2 + drift;             // borde inferior
          const flick = 0.22 + Math.sin(Game.time*0.08 + i*1.3 + tx*0.5) * 0.08;
          ctx.globalAlpha = Math.max(0.12, Math.min(0.4, flick));
          ctx.fillStyle = dustColors[i % dustColors.length];
          ctx.fillRect(Math.round(px), Math.round(py), 1, 1);
        }
        ctx.globalAlpha = 1;
      }
    }
  } else if(t==='^'){
    ctx.globalAlpha = em==='alegria' ? 0.8 : 0.4;
    for(let i=0;i<3;i++){
      const off = (i*9 + Game.time*1.35) % CFG.TILE;
      const yy = sy + CFG.TILE - 1 - off;
      ctx.fillStyle = i%2 ? '#a9b58a' : '#809372';
      ctx.fillRect(sx+4+(i*3)%5, yy, CFG.TILE-10, 1);
    }
    for(let i=0;i<2;i++){
      const off = (i*14 + Game.time*1.65) % CFG.TILE;
      const yy = sy + CFG.TILE - 1 - off;
      ctx.fillStyle = '#d2bd84';
      ctx.fillRect(sx+CFG.TILE-9-i*8, yy, 3, 1);
      ctx.fillRect(sx+CFG.TILE-8-i*8, Math.max(sy, yy-1), 1, 1);
    }
    ctx.globalAlpha = 1;
  } else if(t==='V'){
    const key = tx+','+ty;
    const heated = Game.valveState[key] && Game.valveState[key].heated;
    ctx.fillStyle = '#3a3144';
    ctx.fillRect(sx+4, sy+CFG.TILE-8, CFG.TILE-8, 8);
    ctx.fillStyle = heated ? '#bf7755' : '#5a4a3a';
    ctx.beginPath();
    ctx.arc(sx+CFG.TILE/2, sy+CFG.TILE/2, 8, 0, Math.PI*2);
    ctx.fill();
    ctx.strokeStyle = heated ? '#c78c6c' : '#8a7a6a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx+CFG.TILE/2, sy+CFG.TILE/2, 6, 0, Math.PI*2);
    ctx.stroke();
    const rot = heated ? Game.time*0.1 : 0;
    for(let i=0;i<4;i++){
      const a = rot + i*Math.PI/2;
      ctx.strokeStyle = heated ? '#c78c6c' : '#8a7a6a';
      ctx.beginPath();
      ctx.moveTo(sx+CFG.TILE/2 + Math.cos(a)*2, sy+CFG.TILE/2 + Math.sin(a)*2);
      ctx.lineTo(sx+CFG.TILE/2 + Math.cos(a)*8, sy+CFG.TILE/2 + Math.sin(a)*8);
      ctx.stroke();
    }
    if(heated){
      ctx.fillStyle = '#c78c6c';
      ctx.globalAlpha = 0.3 + Math.sin(Game.time*0.2)*0.2;
      ctx.beginPath();
      ctx.arc(sx+CFG.TILE/2, sy+CFG.TILE/2, 14, 0, Math.PI*2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  } else if(t==='X'){
    // base metálica de advertencia
    ctx.fillStyle = '#2a2030';
    ctx.fillRect(sx, sy+CFG.TILE-4, CFG.TILE, 4);
    ctx.fillStyle = '#b4a06a';
    ctx.globalAlpha = 0.5;
    for(let i=0;i<4;i++) ctx.fillRect(sx+i*7, sy+CFG.TILE-4, 3, 1);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#5a4a6a';
    for(let i=0;i<4;i++){
      ctx.beginPath();
      ctx.moveTo(sx+i*7+1, sy+CFG.TILE-4);
      ctx.lineTo(sx+i*7+4, sy+CFG.TILE-14);
      ctx.lineTo(sx+i*7+7, sy+CFG.TILE-4);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#9a8ac4';
    for(let i=0;i<4;i++) ctx.fillRect(sx+i*7+3, sy+CFG.TILE-12, 1, 6);
    // destello en las puntas
    ctx.fillStyle = '#f4e8d0';
    ctx.globalAlpha = 0.8;
    for(let i=0;i<4;i++) ctx.fillRect(sx+i*7+3, sy+CFG.TILE-13, 1, 1);
    ctx.globalAlpha = 1;
  } else if(t==='C'){
    // v9.0 — Punto de control = FAROL de andén (sprite WORLD_DATA a 1.4x).
    // Apagado (checkpoint0): vidrio gris. Encendido (checkpoint1): guarda progreso.
    const c = Game.checkpoints.find(c=>c.tx===tx && c.ty===ty);
    const on = c && c.activated;
    const cx = sx + CFG.TILE/2;
    // aura encendida con puntillado cálido pixel-art
    if(on && !Game.settings.reduceFx){
      ctx.fillStyle = '#e89a5a';
      ctx.globalAlpha = 0.20 + Math.sin(Game.time*0.1)*0.08;
      ctx.beginPath(); ctx.arc(cx, sy+8, 22, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#f4e8d0';
      for(let d=0; d<4; d++){
        const a = Game.time*0.03 + d*(Math.PI/2);
        ctx.globalAlpha = 0.35 + Math.sin(Game.time*0.12+d)*0.15;
        ctx.fillRect(Math.round(cx + Math.cos(a)*14), Math.round(sy+8 + Math.sin(a)*10), 2, 2);
      }
      ctx.globalAlpha = 1;
    }
    SpriteEngine.drawWorldAnchored(ctx, on ? 'checkpoint1' : 'checkpoint0', 0, cx, sy+CFG.TILE, null, null, 1.4);
  } else if(t==='D'){
    // v11 — FIX PUERTAS DUPLICADAS: si debajo hay otra 'D', este tile es la
    // mitad SUPERIOR de una puerta de 2 tiles → NO se dibuja (sólo la base
    // dibuja el sprite). Antes cada tile 'D' pintaba un sprite completo de
    // 28×56 → puertas duplicadas superpuestas en todos los niveles.
    const _lvlData = Game.currentLevel && Game.currentLevel.data;
    if(_lvlData && ty+1 < _lvlData.length && _lvlData[ty+1][tx] === 'D') return;
    // v9.0 — PUERTA con sprite animado (28x56, 4 frames) a 1.3x: durante la
    // secuencia de salida las hojas corredizas se abren frame a frame.
    const exitK = Game.exitAnim ? Game.exitAnim.openK : 0;
    const open = exitK > 0 || Game.fragmentsCollected>=Game.fragmentsTotal;
    if(open && !Game.settings.reduceFx){
      // haz de luz vertical cuando la puerta se abre (más intenso en la animación)
      const beam = Game.exitAnim ? 0.26 + exitK*0.3 : 0.26;
      ctx.globalAlpha=beam;
      ctx.fillStyle = '#ffc890';
      ctx.fillRect(sx-8, sy-CFG.TILE-6, CFG.TILE+16, CFG.TILE*2+10);
      ctx.globalAlpha=1;
      // partículas ascendentes
      if(Game.time%10===0) spawnParticle(sx+CFG.TILE/2+Game.camera.x, sy+Game.camera.y, '#c99070', {spread:0.8, life:34, size:2, gravity:-0.06, upward:0.8});
    }
    const cx = sx + CFG.TILE/2;
    // frame 0 = cerrada · 1-2 = abriéndose · 3 = abierta
    let dFrame = 0;
    if(Game.exitAnim) dFrame = Math.min(3, Math.floor(exitK * 3.99));
    else if(open) dFrame = 1;
    SpriteEngine.drawWorldAnchored(ctx, 'door', dFrame, cx, sy+CFG.TILE, null, null, 1.3);
    // cerradura con hueco de fragmento cuando falta memoria, o rombo de salida al abrir
    if(!open){
      ctx.fillStyle = '#b49a64';
      ctx.fillRect(cx-2, sy+CFG.TILE-22, 5, 4);
      ctx.fillStyle = '#14101c';
      ctx.fillRect(cx-1, sy+CFG.TILE-21, 3, 2);
    } else if(!Game.exitAnim){
      const bob = Math.sin(Game.time*0.09)*2;
      ctx.fillStyle = '#f4e8d0';
      ctx.globalAlpha = 0.72 + Math.sin(Game.time*0.14)*0.22;
      ctx.fillRect(cx-1, sy-CFG.TILE-14+bob, 3, 3);
      ctx.fillStyle = '#d2bd84';
      ctx.fillRect(cx-3, sy-CFG.TILE-13+bob, 7, 1);
      ctx.globalAlpha = 1;
    }
  } else if(t==='G'){
    // v9.0 — COMPUERTA con sprite: barras metálicas (gate0) que se retraen
    // dejando el marco abierto (gate1) cuando un botón (O) la libera.
    const isOpen = st && st.open;
    SpriteEngine.drawWorldAnchored(ctx, isOpen ? 'gate1' : 'gate0', 0, sx+CFG.TILE/2, sy+CFG.TILE, null, null, 1);
    if(!isOpen){
      ctx.fillStyle = '#9b583e';                       // luz roja = cerrada
      ctx.fillRect(sx+CFG.TILE/2-2, sy+CFG.TILE/2-2, 4, 4);
    } else {
      ctx.fillStyle = '#64734f';                       // luz verde = abierta
      ctx.fillRect(sx+CFG.TILE/2-2, sy+2, 4, 2);
    }
  } else if(t==='Y'){
    // v9.0 — CRISTAL FRÁGIL con sprite de 3 etapas (crumble0/1/2): sano,
    // agrietado y a punto de romperse. Se quiebra tras pisarlo un tiempo.
    if(!(st && st.broken)){
      const k = st ? st.timer / CFG.BRITTLE_FRAMES : 0;
      const stage = k > 0.6 ? 2 : (k > 0.2 ? 1 : 0);
      SpriteEngine.drawWorldAnchored(ctx, 'crumble'+stage, 0, sx+CFG.TILE/2, sy+CFG.TILE, null, null, 1);
      if(k > 0.6 && Game.time%3===0){                // vibración previa a romperse
        ctx.fillStyle = '#bfe8f0'; ctx.globalAlpha = 0.5;
        ctx.fillRect(sx+2+(Math.random()*3|0), sy+6, 2, 2);
        ctx.globalAlpha = 1;
      }
    } else {
      ctx.fillStyle = '#3a5a66';                       // base astillada
      ctx.fillRect(sx+3, sy+CFG.TILE-4, CFG.TILE-6, 4);
      ctx.fillRect(sx+6, sy+CFG.TILE-7, 3, 3);
      ctx.fillRect(sx+CFG.TILE-9, sy+CFG.TILE-8, 2, 4);
    }
  } else if(t==='J'){
    // v9.0 — RESORTE con sprite (bounce0 = arriba, bounce1 = comprimido).
    // Se comprime visualmente justo después del impulso.
    const compressed = Game.time % 24 < 6;
    SpriteEngine.drawWorldAnchored(ctx, compressed ? 'bounce1' : 'bounce0', 0, sx+CFG.TILE/2, sy+CFG.TILE, null, null, 1);
    if(Math.sin(Game.time*0.12+tx) > 0.3){             // flecha de impulso
      ctx.fillStyle = '#c99070';
      const ay = sy + 10 + Math.sin(Game.time*0.1)*2;
      ctx.fillRect(sx+CFG.TILE/2-1, ay, 2, 5);
      ctx.fillRect(sx+CFG.TILE/2-3, ay+2, 6, 2);
    }
  } else if(t==='O'){
    // v9.0 — BOTÓN DE PRESIÓN con sprite (button0 = suelto, button1 = hundido).
    const pressed = st && st.pressed;
    SpriteEngine.drawWorldAnchored(ctx, pressed ? 'button1' : 'button0', 0, sx+CFG.TILE/2, sy+CFG.TILE, null, null, 1);
    if(!pressed && !Game.settings.reduceFx){           // pulso visible a distancia
      ctx.globalAlpha = 0.25 + Math.sin(Game.time*0.12)*0.15;
      ctx.fillStyle = '#9b583e';
      ctx.beginPath(); ctx.arc(sx+CFG.TILE/2, sy+CFG.TILE-8, 12, 0, Math.PI*2); ctx.fill();
      ctx.globalAlpha = 1;
    }
  } else if(t==='Z'){
    // v9.0 — INTERRUPTOR DE EMOCIÓN con palanca (lever0 = sin usar,
    // lever1 = activada) + orbe de 4 puntos orbitando mientras está activo.
    const used = st && st.pressed;
    const bob = Math.sin(Game.time*0.08 + tx)*2;
    const oy = sy + CFG.TILE/2 - 6 + bob;
    SpriteEngine.drawWorldAnchored(ctx, used ? 'lever1' : 'lever0', 0, sx+CFG.TILE/2, sy+CFG.TILE, null, null, 1);
    if(!used){
      ctx.fillStyle = '#f4e8d0';
      ctx.beginPath(); ctx.arc(sx+CFG.TILE/2, oy, 5, 0, Math.PI*2); ctx.fill();
      const dotCols = ['#9b583e','#5c7880','#6d6b70','#64734f'];
      for(let i=0;i<4;i++){
        const a = Game.time*0.05 + i*Math.PI/2;
        ctx.fillStyle = dotCols[i];
        ctx.fillRect(sx+CFG.TILE/2 + Math.cos(a)*10 - 1.5, oy + Math.sin(a)*10 - 1.5, 3, 3);
      }
      if(!Game.settings.reduceFx){
        ctx.globalAlpha = 0.2 + Math.sin(Game.time*0.1)*0.1;
        ctx.fillStyle = '#f4e8d0';
        ctx.beginPath(); ctx.arc(sx+CFG.TILE/2, oy, 13, 0, Math.PI*2); ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
  } else if(t==='T' || t==='L'){
    // v9.0 — FAROL de pared con sprite (lamp) a 1.2x + llama de emoción.
    SpriteEngine.drawWorldAnchored(ctx, 'lamp', 0, sx+CFG.TILE/2, sy+CFG.TILE, null, null, 1.2);
    const flicker = Math.sin(Game.time*0.2 + tx*1.3)*1.5;
    ctx.fillStyle = info.accent;
    ctx.beginPath();
    ctx.ellipse(sx+CFG.TILE/2, sy+6+flicker, 3, 5, 0, 0, Math.PI*2);
    ctx.fill();
    ctx.fillStyle = info.glow;
    ctx.beginPath();
    ctx.ellipse(sx+CFG.TILE/2, sy+7+flicker, 1.5, 3, 0, 0, Math.PI*2);
    ctx.fill();
    if(!Game.settings.reduceFx){
      // Haló de luz hecho con pocos píxeles separados: evita los bloques
      // planos y los círculos lisos que se veían ajenos al arte pixelado.
      ctx.fillStyle = info.glow;
      for(let gy=-15; gy<=15; gy+=5){
        for(let gx=-15; gx<=15; gx+=5){
          const dist = gx*gx + gy*gy;
          if(dist < 190 && ((Math.floor(gx/5)+Math.floor(gy/5))&1)===0){
            ctx.globalAlpha = 0.045 + (1-dist/190)*0.055;
            ctx.fillRect(Math.round(sx+CFG.TILE/2+gx), Math.round(sy+8+gy), 2, 2);
          }
        }
      }
      ctx.globalAlpha = 1;
    }
  } else if(t==='M'){
    // Nuevo puesto de recuerdos: marquesina, madera, vitrina y cajones.
    // Se mantiene pequeño y anclado al suelo para respetar la escala del mapa.
    const mx=Math.round(sx+CFG.TILE/2), ground=sy+CFG.TILE;
    ctx.fillStyle='#171f24';ctx.fillRect(mx-27,ground-53,54,51);
    ctx.fillStyle='#59463a';ctx.fillRect(mx-25,ground-51,50,47);
    // Tela de estación cosida a una marquesina, con toldo en tres paños.
    ctx.fillStyle='#78866e';ctx.fillRect(mx-31,ground-62,62,7);
    ctx.fillStyle='#d1b77a';ctx.fillRect(mx-31,ground-62,62,2);
    ctx.fillStyle='#4d635c';ctx.fillRect(mx-27,ground-55,54,5);
    ctx.fillStyle='#b78b65';ctx.fillRect(mx-25,ground-50,4,42);ctx.fillRect(mx+21,ground-50,4,42);
    // Vitrina con compartimentos reales en vez de tres rectángulos iguales.
    ctx.fillStyle='#27373a';ctx.fillRect(mx-19,ground-45,38,25);
    ctx.fillStyle='#8b9a85';ctx.fillRect(mx-16,ground-42,32,1);ctx.fillRect(mx-16,ground-29,32,2);
    ctx.fillStyle='#b78b65';ctx.fillRect(mx-5,ground-42,2,13);
    // Cinta, frasco y tarjeta descansan en estantes diferenciados.
    ctx.fillStyle='#c28b66';ctx.fillRect(mx-13,ground-39,7,4);ctx.fillRect(mx-12,ground-35,5,2);
    ctx.fillStyle='#7e9480';ctx.fillRect(mx+2,ground-39,5,7);ctx.fillStyle='#d1b77a';ctx.fillRect(mx+3,ground-41,3,2);
    ctx.fillStyle='#d1c19e';ctx.fillRect(mx+10,ground-39,4,7);ctx.fillStyle='#7c6550';ctx.fillRect(mx+11,ground-36,2,1);
    ctx.fillStyle='#8e7152';ctx.fillRect(mx-20,ground-19,40,3);
    ctx.fillStyle='#d1b77a';ctx.fillRect(mx-8,ground-15,16,4);
    ctx.fillStyle='#283538';ctx.fillRect(mx-24,ground-8,48,6);
    ctx.fillStyle='#59634f';ctx.fillRect(mx-20,ground-3,8,3);ctx.fillRect(mx+12,ground-3,8,3);
    ctx.fillStyle='#263537';ctx.fillRect(mx-21,ground-72,42,9);ctx.fillStyle='#d8c18d';
    ctx.font='6px Silkscreen';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('RECUERDOS',mx,ground-67.5);
    // Pulso de "E" encima de la máquina si hay un jugador cercano
    let playerNear = false;
    for(const p of getActivePlayers()){
      if(!p.dead && Math.abs(p.x + p.w/2 - (tx*CFG.TILE + CFG.TILE/2)) < 50 &&
         Math.abs(p.y + p.h/2 - (ty*CFG.TILE + CFG.TILE/2)) < 60){
        playerNear = true; break;
      }
    }
    if(playerNear){
      const pulse = 0.6 + Math.sin(Game.time*0.18)*0.4;
      ctx.fillStyle = '#d5b776';
      ctx.globalAlpha = pulse;
      // Marco de "E" pulsante
      ctx.fillRect(sx+CFG.TILE/2-4, sy-12, 8, 10);
      ctx.fillStyle = '#16171f';
      ctx.font = 'bold 9px Silkscreen';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('E', sx+CFG.TILE/2, sy-7);
      ctx.globalAlpha = 1;
      // Texto "TIENDA"
      ctx.fillStyle = '#e2d2ac';
      ctx.globalAlpha = 0.7;
      ctx.font = '7px Silkscreen';
      ctx.fillText('TIENDA', sx+CFG.TILE/2, sy-22);
      ctx.globalAlpha = 1;
    }
  }
}

// v11 — FRAGMENTO DE MEMORIA = MINICASSETE ("la cinta" del hermano).
// La estrella genérica se sustituye por un cassette: cuerpo dorado,
// etiqueta crema con línea de texto, ventanita con dos carretes que
// GIRAN (2 frames alternos). 12×10 px a escala 2 = 24×20 en pantalla.
const FRAG_MAP_A = [
  '..WWWWWWWW..',
  '.WBBBBBBBBW.',
  'WLLLLLLLLLLW',
  'WLWWWWWWWWLW',
  'WBBBBBBBBBBW',
  'WBBDRBBDRBBW',
  'WBBRDBBRDBBW',
  'WBBBBBBBBBBW',
  '.WBBBBBBBBW.',
  '..WWWWWWWW..',
];
const FRAG_MAP_B = [
  '..WWWWWWWW..',
  '.WBBBBBBBBW.',
  'WLLLLLLLLLLW',
  'WLWWWWWWWWLW',
  'WBBBBBBBBBBW',
  'WBBRDBBRDBBW',
  'WBBDRBBDRBBW',
  'WBBBBBBBBBBW',
  '.WBBBBBBBBW.',
  '..WWWWWWWW..',
];
const FRAG_COLORS = {
  W:'#2a1a10',      // contorno oscuro (igual que antes)
  B:'#b49a64',      // cuerpo dorado
  L:'#f4e8d0',      // etiqueta crema
  D:'#3a2818',      // ventana oscura de los carretes
  R:'#d8d0bd',      // radio blanco del carrete (gira)
};

// v13.3 — Fragmento de memoria: minicasete pixel-art apoyado en el suelo,
// sin halo ni bob; los carretes y pequeñas chispas conservan la animación.
function drawFragments(){
  for(const f of Game.fragments){
    if(f.collected) continue;
    const sx = f.x - Game.camera.x;
    // El fragmento descansa sobre el terreno en vez de flotar con un halo.
    const sy = f.y - Game.camera.y + 4;
    // Minicassette 12×10 a escala 2 (24×20), carretes girando con 2 frames
    const S = 2;
    const map = Math.floor(Game.time*0.08) % 2 === 0 ? FRAG_MAP_A : FRAG_MAP_B;
    const w = map[0].length, hgt = map.length;
    for(let y=0;y<hgt;y++){
      const row = map[y];
      for(let x=0;x<row.length;x++){
        const c = FRAG_COLORS[row[x]];
        if(!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(sx - (w*S)/2 + x*S, sy - (hgt*S)/2 + y*S, S, S);
      }
    }
    // Chispas doradas que orbitan (subtle, sin neón)
    if(!Game.settings.reduceFx){
      for(let i=0;i<3;i++){
        const a = Game.time*0.05 + i*(Math.PI*2/3);
        const px = sx + Math.cos(a)*16;
        const py = sy + Math.sin(a*2)*7;
        ctx.globalAlpha = 0.5 + Math.sin(Game.time*0.2 + i)*0.3;
        ctx.fillStyle = '#f4e8d0';
        ctx.fillRect(px, py, 2, 2);
      }
      ctx.globalAlpha = 1;
      // Destello blanco ocasional
      const tw = (Game.time + f.bobTime*10) % 40;
      if(tw < 8){
        ctx.fillStyle = '#d8d0bd';
        ctx.globalAlpha = 1 - tw/8;
        ctx.fillRect(sx-1, sy-8, 2, 2);
        ctx.globalAlpha = 1;
      }
    }
  }
  drawKeepsakes();
}

// Recuerdo oculto opcional. Tiene forma de ficha postal de borde duro para
// mantener la lectura pixel-art sin competir con los fragmentos obligatorios.
function drawKeepsakes(){
  for(const item of (Game.keepsakes||[])){
    if(item.collected)continue;
    const x=Math.round(item.x-Game.camera.x),y=Math.round(item.y-Game.camera.y);
    ctx.fillStyle='#181e20';ctx.fillRect(x-9,y-8,18,16);
    ctx.fillStyle='#c7b783';ctx.fillRect(x-7,y-7,14,12);
    ctx.fillStyle='#e2d8bd';ctx.fillRect(x-5,y-5,10,8);
    ctx.fillStyle='#ad705d';ctx.fillRect(x+1,y-3,3,3);ctx.fillRect(x-3,y+1,6,1);
    ctx.fillStyle='#62584a';ctx.fillRect(x-7,y+5,14,2);
    if(!Game.settings.reduceFx&&Math.floor(Game.time/24)%4===0){
      ctx.fillStyle='#e6d4a5';ctx.fillRect(x+10,y-10,2,2);
    }
  }
}

// Dibuja los enemigos del nivel. v6.0: si la criatura tiene sprite real
// (ENEMY_SPRITES + assets cargados) se dibuja el sprite; si no (el 'eco'
// fantasma de los niveles secretos) se usa el fantasma pixel de la v5.
function drawEchoes(){
  for(const e of Game.echoes){
    if(!e.alive) continue;
    const sx = e.x - Game.camera.x;
    const sy = e.y - Game.camera.y;
    if(e.variant && ENEMY_SPRITES[e.variant]){
      drawEnemyCreature(e, sx, sy);
    } else {
      drawEcoGhost(e, sx, sy);
    }
  }
  // Proyectiles de enemigos a distancia (Centella) y ondas de élite (Centinela)
  if(Game.enemyProjectiles && Game.enemyProjectiles.length){
    for(const pr of Game.enemyProjectiles){
      const px = pr.x - Game.camera.x, py = pr.y - Game.camera.y;
      ctx.save();
      ctx.fillStyle = pr.color || '#f0c46b';
      ctx.globalAlpha = 0.28;
      ctx.beginPath(); ctx.arc(px, py, pr.r + 4, 0, Math.PI*2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#fff5dc';
      ctx.fillRect(px - pr.r/2, py - pr.r/2, pr.r, pr.r);
      ctx.strokeStyle = pr.color || '#f0c46b';
      ctx.lineWidth = 2;
      ctx.strokeRect(px - pr.r/2 - 1, py - pr.r/2 - 1, pr.r + 2, pr.r + 2);
      ctx.restore();
    }
  }
}

// Criatura con sprite real: animación por frames, volteo según dirección,
// apoyo de pies estable y sin círculos de aura ni sombra de contacto.
// v9: los sprites vienen de WORLD_DATA vía SpriteEngine y se dibujan un
// 50% MÁS GRANDES (los tamaños ya van dentro de SPECIES.h).
function drawEnemyCreature(e, sx, sy){
  const def = SPECIES[e.variant] || ENEMY_SPRITES[e.variant];
  const D = WORLD_DATA[def.key];
  const drawH = def.h;
  const drawW = D ? Math.round(drawH * (D.w / D.h)) : drawH;
  const idx = enemyFrameIndex(e, def);
  const isFly = def.mode === 'fly';
  // Los enemigos terrestres apoyan los pies en el suelo aunque su sprite
  // sea más alto que la caja de colisión. Antes se centraban ambos y el arte
  // se hundía unos píxeles en la plataforma.
  const footY = sy + (def.hitH || drawH) / 2;
  const spriteY = isFly ? sy - drawH/2 : footY - drawH;
  // flotación senoidal suave para voladores; para terrestres, un pico de
  // 1px sincronizado con la zancada (los frames ya tienen "bounce" propio)
  const bob = isFly ? Math.sin(Game.time*0.1 + e.phase)*2 : 0;

  // v13.27 — Reactividad emocional: obtener estado visual
  const emotionalVisualState = (typeof getEmotionalVisualState === 'function') ? getEmotionalVisualState(e) : 'neutral';
  const emotionalBehavior = (typeof getEmotionalBehavior === 'function') ? getEmotionalBehavior(e) : null;

  // --- sprite: v9.6 — intenta PRIMERO el PNG (calidad mejorada), si no
  // está disponible cae al RLE de WORLD_DATA. NO se usan placeholders
  // genéricos: el fallback es el sprite pixel-art real.
  // (WORLD_DATA mira a la IZQUIERDA: voltear si dir>0)
  // Los PNG se cargan desde assets/enemies/<folder>/frame_N.png
  // v13.0 — las criaturas terrestres rediseñadas usan sus secuencias PNG
  // completas. Los voladores mantienen el sprite procedural lateral de
  // siempre; faltantes de PNG vuelven al RLE original.
  // Contraste figura/fondo discreto: evita que criaturas oscuras se pierdan en edificios nocturnos
  ctx.save();
  ctx.globalAlpha = e.variant === 'centinela' ? 0.24 : 0.16;
  ctx.fillStyle = e.variant === 'centella' ? '#f0c46b' : (e.variant === 'centinela' ? '#d67e67' : '#d8d2be');
  ctx.beginPath();
  ctx.ellipse(sx, spriteY + (isFly ? bob : 0) + drawH * 0.56, drawW * 0.48, drawH * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if(e.variant === 'centella'){
    // Sprite pixel-art propio de Centella (orbe de señal con alas de cobre)
    const cy = spriteY + bob + drawH / 2;
    const flap = Math.sin(Game.time * 0.28 + e.phase) * 4;
    ctx.save();
    ctx.fillStyle = '#8b5e3c';
    ctx.fillRect(sx - 13, cy - 4 + flap, 7, 4);
    ctx.fillRect(sx + 6, cy - 4 - flap, 7, 4);
    ctx.fillStyle = '#2d2438';
    ctx.fillRect(sx - 7, cy - 7, 14, 14);
    ctx.strokeStyle = '#dfbf7b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sx - 7, cy - 7, 14, 14);
    ctx.fillStyle = e.telegraph > 0 ? '#fff5dc' : '#f0c46b';
    ctx.fillRect(sx - 3, cy - 3, 6, 6);
    ctx.restore();
  } else if(e.variant === 'centinela'){
    // Sprite pixel-art propio de Centinela (guardián acorazado 3 HP)
    const cy = footY - 30;
    ctx.save();
    ctx.fillStyle = e.hurtCd > 14 ? '#fff5dc' : '#3a2d33';
    ctx.fillRect(sx - 13, cy, 26, 28);
    ctx.fillStyle = '#6c5150';
    ctx.fillRect(sx - 11, cy + 2, 22, 10);
    ctx.fillStyle = '#dfbf7b';
    ctx.fillRect(sx - 8, cy + 6, 16, 3); // visor dorado
    ctx.fillStyle = '#d67e67';
    ctx.fillRect(sx - 4, cy - 5, 8, 5); // cresta élite
    ctx.strokeStyle = '#d67e67';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sx - 13, cy, 26, 28);
    ctx.restore();
  } else {
    const newDrawn = (typeof ENEMY_PX_SPRITES !== 'undefined' && ENEMY_PX_SPRITES.tryDraw) ?
      ENEMY_PX_SPRITES.tryDraw(ctx, e, sx, sy, drawH, drawW, e.dir > 0) : false;
    if(!newDrawn){
      const pngDrawn = (typeof ENEMY_PNG !== 'undefined' && ENEMY_PNG.tryDraw) ?
        ENEMY_PNG.tryDraw(ctx, e, sx, sy, drawH, drawW, e.dir > 0) : false;
      if(!pngDrawn){
        drawSpeciesFrame(def.key, idx, sx - drawW/2, spriteY + (isFly ? bob : 0), drawW, drawH, e.dir > 0);
      }
    }
  }

  // Escudo frontal de Ferrus (lectura clara de defensa frontal)
  if(e.variant === 'ferrus' && e._emotionalBehavior !== 'cooled'){
    ctx.save();
    const shX = sx + e.dir * (drawW * 0.44);
    ctx.fillStyle = '#dfbf7b';
    ctx.fillRect(shX - 2, footY - 20, 4, 18);
    ctx.restore();
  }
  // Aviso previo visual (telegraph) para Centella, Centinela y Brasita
  if(e.telegraph > 0){
    ctx.save();
    const pulse = 0.45 + 0.45 * Math.sin(Game.time * 0.5);
    ctx.strokeStyle = e.variant === 'centinela' ? '#d67e67' : '#f0dba0';
    ctx.lineWidth = 2;
    ctx.globalAlpha = pulse;
    ctx.beginPath();
    ctx.arc(sx, sy, (e.variant === 'centinela' ? 22 : 16) + (32 - Math.min(32, e.telegraph)) * 0.25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  // Barra de vida de 3 pips para enemigos de élite (Centinela)
  if((e.maxHp || 1) > 1){
    const bw = 28, bx = sx - bw / 2, by = footY - drawH - 9;
    ctx.fillStyle = '#0d1419';
    ctx.fillRect(bx - 1, by - 1, bw + 2, 6);
    for(let hi = 0; hi < e.maxHp; hi++){
      ctx.fillStyle = hi < (e.hp || 0) ? '#dfbf7b' : '#354147';
      ctx.fillRect(bx + hi * 9 + 1, by, 7, 4);
    }
  }

  // v13.27 — Efectos visuales de reactividad emocional
  if(!Game.settings.reduceFx && emotionalVisualState !== 'neutral'){
    ctx.save();
    const centerX = sx;
    const centerY = spriteY + (isFly ? bob : 0) + drawH/2;
    if(emotionalVisualState === 'resonance'){
      // Brillo de resonancia: aura pulsante del color de la emoción
      const pulse = Math.sin(Game.time * 0.3) * 0.5 + 0.5;
      const emotionColor = EMOTION_INFO[Player.emotion]?.glow || '#f4c842';
      ctx.strokeStyle = emotionColor;
      ctx.lineWidth = 2 + pulse * 2;
      ctx.globalAlpha = 0.4 + pulse * 0.3;
      ctx.beginPath();
      ctx.arc(centerX, centerY, drawH * 0.6, 0, Math.PI * 2);
      ctx.stroke();
      // Partículas de resonancia
      if(Game.time % 10 === 0){
        spawnParticle(e.x, e.y, emotionColor, {spread:1, life:20, size:2, gravity:-0.03, upward:0.4});
      }
    } else if(emotionalVisualState === 'countered'){
      // Efecto de contrarresto: aura azul fría, partículas de "debilidad"
      const pulse = Math.sin(Game.time * 0.4) * 0.5 + 0.5;
      ctx.strokeStyle = '#4da6ff';
      ctx.lineWidth = 1 + pulse * 1.5;
      ctx.globalAlpha = 0.3 + pulse * 0.2;
      ctx.beginPath();
      ctx.arc(centerX, centerY, drawH * 0.5, 0, Math.PI * 2);
      ctx.stroke();
      // Partículas de contrarresto (hielo/vapor)
      if(Game.time % 15 === 0){
        spawnParticle(e.x, e.y, '#4da6ff', {spread:0.8, life:30, size:1.5, gravity:-0.05, upward:0.5});
      }
      // Indicador visual específico por comportamiento
      if(emotionalBehavior === 'frozen' || emotionalBehavior === 'freeze'){
        // Icono de "congelado" sobre el enemigo
        ctx.fillStyle = '#4da6ff';
        ctx.globalAlpha = 0.8;
        ctx.font = '14px Silkscreen';
        ctx.textAlign = 'center';
        ctx.fillText('❄', centerX, spriteY - 10);
      }
    }
    ctx.restore();
  }

  // --- chispitas de eco (ambientación, igual que la v5) ---
  if(!Game.settings.reduceFx && Game.time%20===0){
    spawnParticle(e.x, e.y + drawH/2, '#6d6b70', {spread:0.5, life:26, size:1, gravity:-0.02, upward:0.3});
  }
}

// Fantasma pixel original de la v5 (ecos de memoria de los niveles secretos),
// con ojos que siguen al jugador.
function drawEcoGhost(e, sx, sy){
    // v5.0 — fantasma pixel: sábana clara con contorno oscuro y faldón ondulante
    const wob = Math.sin(Game.time*0.15);
    ctx.globalAlpha = 0.95;
    // contorno/faldón oscuro
    ctx.fillStyle = '#2c2440';
    ctx.beginPath();
    ctx.arc(sx, sy-2, 11, Math.PI, 0);
    ctx.lineTo(sx+11, sy+9+wob);
    for(let i=0;i<4;i++) ctx.lineTo(sx+11-(i+1)*5.5, sy+9 + Math.sin(Game.time*0.15+i)*2);
    ctx.closePath(); ctx.fill();
    // cuerpo claro
    ctx.fillStyle = '#9a8ac4';
    ctx.beginPath();
    ctx.arc(sx, sy-3, 8, Math.PI, 0);
    ctx.lineTo(sx+8, sy+7+wob*0.5);
    for(let i=0;i<4;i++) ctx.lineTo(sx+8-(i+1)*4, sy+7 + Math.sin(Game.time*0.15+i)*1.5);
    ctx.closePath(); ctx.fill();
    // sombreado interior
    ctx.fillStyle = '#6d6b70';
    ctx.fillRect(sx-6, sy-1, 12, 5);
    ctx.fillStyle = '#9a8ac4';
    ctx.fillRect(sx-6, sy-2, 12, 1);
    ctx.globalAlpha = 1;
    // ojos con pupilas que siguen al jugador
    const dx = (Player.x + Player.w/2) - e.x;
    const dy = (Player.y + Player.h/2) - e.y;
    const dl = Math.max(1, Math.sqrt(dx*dx + dy*dy));
    const pxo = Math.round(dx/dl*1.4), pyo = Math.round(dy/dl*1.4);
    ctx.fillStyle = '#9a8ac4';
    ctx.fillRect(sx-4, sy-4, 2, 2); ctx.fillRect(sx+2, sy-4, 2, 2);
    ctx.fillStyle = '#1a1018';
    ctx.fillRect(sx-3+pxo, sy-3+pyo, 1, 1); ctx.fillRect(sx+3+pxo, sy-3+pyo, 1, 1);
    // hilos de eco que se desprenden
    if(!Game.settings.reduceFx && Game.time%20===0){
      spawnParticle(e.x, e.y+6, '#6d6b70', {spread:0.5, life:26, size:1, gravity:-0.02, upward:0.3});
    }
}

// ============================================================
// v13.3 — RENDER DE JEFES: siluetas grandes y diferenciadas, animación
// y detalles propios. Se retiran círculos decorativos y sombras bajo ellos;
// los telegráficos de ataque siguen visibles.
//   menor    → espectro con humo + fragmentos en órbita elíptica
//   guardian → coloso pesado con grietas + núcleo rojo + polvo
//   espejo   → cristal facetado con polvo de espejo + destellos
//   final    → corona facetada + brazos espectrales + orbes
// ============================================================

// BOSS 1 — ECO MENOR: espectro esbelto con humo ascendente y 3
// fragmentos en órbita elíptica. Identidad: espectral, frágil pero veloz.
function drawBossMenor(cx, cy, info, flash){
  const wob = Math.sin(Game.time*0.08)*3;
  const fi = Math.floor(Game.time*0.12) % 4;
  const scale = 2.1;
  // Humo ascendente (5 volutas grises)
  for(let i=0;i<5;i++){
    const t = (Game.time*0.04 + i*0.6) % 1;
    const px = cx + Math.sin(Game.time*0.05 + i)*8;
    const py = (Boss.y - Game.camera.y) + 8 - t*60;
    ctx.globalAlpha = (1-t)*0.4;
    ctx.fillStyle = '#7a6a90';
    ctx.beginPath(); ctx.arc(px, py, 4+t*6, 0, Math.PI*2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if(flash) ctx.filter = 'brightness(1.85) saturate(.45)';
  // v11.1+ — sprite procedural lateral (módulo 35)
  const tgt = getActivePlayers()[0];
  const facing = (tgt && (tgt.x + tgt.w/2) > Boss.x + Boss.w/2) ? 1 : -1;
  const em = bossPhaseEmotion();
  const sprCv = BOSS_PX_SPRITES.get('menor', facing > 0 ? 'east' : 'west', fi % 3, em, bossVisualMotion('menor'));
  if(sprCv){
    drawBossSpriteFit(sprCv,cx,Boss.y-Game.camera.y-4+wob,Boss.h,Boss.w);
  } else {
    SpriteEngine.drawWorldAnchored(ctx, 'b_eco', fi, cx, Boss.y + Boss.h + 6 + wob, null, null, scale);
  }
  ctx.filter = 'none';
  // 3 fragmentos en órbita elíptica, sin círculos alrededor del personaje.
  for(let i=0;i<3;i++){
    const a = Game.time*0.05 + i*(Math.PI*2/3);
    const fx = cx + Math.cos(a)*54, fy = cy - 8 + Math.sin(a)*22 + wob;
    ctx.fillStyle = i%2 ? info.glow : '#b49a64';
    ctx.beginPath();
    ctx.moveTo(fx, fy-6); ctx.lineTo(fx+5, fy); ctx.lineTo(fx, fy+6); ctx.lineTo(fx-5, fy);
    ctx.closePath(); ctx.fill();
  }
}

// BOSS 2 — GUARDIÁN DEL SILENCIO: coloso de piedra BAJO y pesado.
// Identidad: macizo, sísmico. NUNCA flota — pisa el suelo.
function drawBossGuardian(sx, sy, info, flash){
  const cx = sx + Boss.w/2;
  const scale = 2.1;
  const gyS = (Boss.y + Boss.h + 4) - Game.camera.y;
  // Grietas radiales en el suelo (más intensas en slam_tell)
  const crackA = Boss.state === 'slam_tell' ? 0.6 + Math.sin(Game.time*0.3)*0.2 : 0.25;
  ctx.strokeStyle = 'rgba(50,32,20,' + crackA + ')';
  ctx.lineWidth = 1.5;
  for(let i=0;i<6;i++){
    const a = (i/6)*Math.PI - Math.PI/2;
    const r1 = 30, r2 = 60 + Math.sin(Game.time*0.1 + i)*8;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a)*r1, gyS + Math.abs(Math.sin(a))*4);
    ctx.lineTo(cx + Math.cos(a)*r2, gyS + Math.abs(Math.sin(a))*8);
    ctx.stroke();
  }
  const fi = Boss.state === 'slam' || Boss.state === 'slam_tell'
    ? Math.min(4, 1 + Math.floor(Game.time*0.2) % 4)
    : (Boss.state === 'charge' ? 3 : Math.floor(Game.time*0.08) % 2);
  if(flash) ctx.filter = 'brightness(1.85) saturate(.45)';
  // v11.1+ — sprite procedural lateral
  const tgtG = getActivePlayers()[0];
  let facingG = (tgtG && (tgtG.x + tgtG.w/2) > Boss.x + Boss.w/2) ? 1 : -1;
  if(Boss.state === 'charge' || Boss.state === 'charge_tell') facingG = Boss.chargeDir || facingG;
  const emG = bossPhaseEmotion();
  const sprG = BOSS_PX_SPRITES.get('guardian', facingG > 0 ? 'east' : 'west', fi % 2, emG, bossVisualMotion('guardian'));
  if(sprG){
    drawBossSpriteFit(sprG,cx,Boss.y-Game.camera.y-4,Boss.h,Boss.w);
  } else {
    SpriteEngine.drawWorldAnchored(ctx, 'b_guardian', fi, cx, sy + Boss.h + 4, null, null, scale);
  }
  ctx.filter = 'none';
  // Núcleo rojo pulsante en el pecho (en idle/recover)
  if(Boss.state === 'idle' || Boss.state === 'recover'){
    const beat = 4 + Math.sin(Game.time*0.12)*1.5;
    ctx.fillStyle = '#9b583e';
    ctx.beginPath(); ctx.arc(cx, sy + 90, beat, 0, Math.PI*2); ctx.fill();
    ctx.globalAlpha = 0.4;
    ctx.beginPath(); ctx.arc(cx, sy + 90, beat+4, 0, Math.PI*2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  // Líneas de velocidad + polvo al embestir
  if(Boss.state === 'charge'){
    ctx.fillStyle = 'rgba(190,180,155,0.38)';
    for(let i=0;i<5;i++) ctx.fillRect(cx - Boss.chargeDir*(30+i*18), sy+16+i*18, 18, 2);
    ctx.fillStyle = 'rgba(180,160,130,0.4)';
    for(let i=0;i<8;i++) ctx.fillRect(cx - Boss.chargeDir*(20+i*12) + Math.sin(i)*3, sy+80+i*4, 5, 4);
  }
}

// BOSS 3 — ESPEJO ROTO: cristal tallado, facetado, con polvo de
// espejo orbitando. Identidad: geométrico, frío, inestable.
function drawBossEspejo(cx, cy, info, flash){
  const fi = Math.floor(Game.time*0.1) % 5;
  const scale = 2.1;
  // Polvo de espejo (10 motas cyan/blancas orbitando)
  for(let i=0;i<10;i++){
    const t = (Game.time*0.03 + i*0.4) % 1;
    const a = i * 1.7;
    const r = 40 + Math.sin(Game.time*0.05 + i)*15;
    const px = cx + Math.cos(a)*r;
    const py = cy + Math.sin(a)*r*0.5 - 20 + t*30;
    ctx.globalAlpha = (1-t)*0.6;
    ctx.fillStyle = i%2 ? '#aab4ad' : '#d8d0bd';
    ctx.fillRect(px, py, 2, 2);
  }
  ctx.globalAlpha = 1;
  if(flash) ctx.filter = 'brightness(1.85) saturate(.45)';
  // v11.1+ — sprite procedural lateral
  const tgtE = getActivePlayers()[0];
  const facingE = (tgtE && (tgtE.x + tgtE.w/2) > Boss.x + Boss.w/2) ? 1 : -1;
  const emE = bossPhaseEmotion();
  const sprE = BOSS_PX_SPRITES.get('espejo', facingE > 0 ? 'east' : 'west', fi % 5, emE);
  if(sprE){
    const spriteH = Boss.h * 1.08;
    const spriteW = spriteH * (sprE.width / sprE.height);
    ctx.drawImage(sprE, cx - spriteW/2, Boss.y - Game.camera.y - 4, spriteW, spriteH);
  } else {
    SpriteEngine.drawWorldAnchored(ctx, 'b_espejo', fi, cx, Boss.y + Boss.h + 6, null, null, scale);
  }
  ctx.filter = 'none';
  // 4 facetas que rotan (líneas finas, no aura)
  ctx.strokeStyle = 'rgba(190,190,174,0.42)';
  ctx.lineWidth = 1.5;
  for(let i=0;i<4;i++){
    const a = Game.time*0.04 + i*(Math.PI/2);
    const r = 60;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a)*r, cy + Math.sin(a)*r*0.7);
    ctx.lineTo(cx + Math.cos(a+0.15)*r*0.7, cy + Math.sin(a+0.15)*r*0.5);
    ctx.stroke();
  }
  // Destello compacto: el antiguo barrido diagonal medía 160 px y tapaba
  // el cuerpo del jefe y buena parte de la arena.
  const shimmer = Math.sin(Game.time*0.1);
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = '#d8d0bd';
  ctx.fillRect(cx + shimmer*12 - 2, cy - 24, 3, 32);
  ctx.globalAlpha = 1;
}

// BOSS 4 — LA VOZ ORIGINAL: corona majestuosa,
// 4 brazos espectrales (una emoción cada uno) y orbes en órbita.
function drawBossFinal(cx, cy, info, flash){
  const fi = Math.floor(Game.time*0.1) % 5;
  const scale = 2.1;
  // Brazos espectrales (rayos por emoción)
  const armCols = ['#9b583e', '#5c7880', '#6d6b70', '#64734f'];
  for(let i=0;i<4;i++){
    const a = Game.time*0.02 + i*(Math.PI/2) + Math.sin(Game.time*0.05)*0.2;
    const armR = 80 + Math.sin(Game.time*0.05 + i)*8;
    const ex = cx + Math.cos(a)*armR, ey = cy + Math.sin(a)*armR*0.6;
    ctx.strokeStyle = armCols[i];
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.fillStyle = armCols[i];
    ctx.beginPath(); ctx.arc(ex, ey, 5, 0, Math.PI*2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.lineWidth = 1;
  if(flash) ctx.filter = 'brightness(1.85) saturate(.45)';
  // v11.1+ — sprite procedural lateral
  const tgtF = getActivePlayers()[0];
  const facingF = (tgtF && (tgtF.x + tgtF.w/2) > Boss.x + Boss.w/2) ? 1 : -1;
  const emF = bossPhaseEmotion();
  const sprF = BOSS_PX_SPRITES.get('final', facingF > 0 ? 'east' : 'west', fi % 3, emF, bossVisualMotion('final'));
  if(sprF){
    drawBossSpriteFit(sprF,cx,Boss.y-Game.camera.y-4,Boss.h,Boss.w);
  } else {
    SpriteEngine.drawWorldAnchored(ctx, 'b_final', fi, cx, Boss.y + Boss.h + 6, null, null, scale);
  }
  ctx.filter = 'none';
  // Orbes de las emociones (1 por fase; 4 en la final)
  const nOrbs = Math.min(4, Boss.phase + 1);
  for(let i=0;i<nOrbs;i++){
    const a = Game.time*0.045 + i*(Math.PI*2/nOrbs);
    const ox = cx + Math.cos(a)*72, oy = cy+8 + Math.sin(a)*40;
    ctx.fillStyle = armCols[i];
    ctx.beginPath(); ctx.arc(ox, oy, 7, 0, Math.PI*2); ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawBossSpriteFit(sprite,cx,top,maxH,maxW){
  // v13.17 — Tamaño SIEMPRE constante sin importar el frame de animación.
  // Antes, el sprite se escalaba al aspect ratio del frame, lo que hacía
  // que el boss pareciera "crecer" en algunos frames (charge/prepare) y
  // "encogerse" en otros (idle). Ahora fijamos el tamaño al hitbox del boss.
  const aspect=sprite.width/sprite.height;
  let h=maxH,w=h*aspect;
  if(w>maxW){w=maxW;h=w/aspect;}
  // Centrar verticalmente en el maxH
  ctx.drawImage(sprite,cx-w/2,top+(maxH-h)/2,w,h);
}

// Copia de espejo para el combate: criatura facetada propia, no otra instancia del sprite del jugador.
function drawMirrorClone(x, y, alpha, facing){
  ctx.save();ctx.globalAlpha=alpha;ctx.translate(x+9,y);if(facing<0)ctx.scale(-1,1);
  // Fragmentos suspendidos alrededor del cuerpo
  ctx.fillStyle='#596673';ctx.beginPath();ctx.moveTo(-10,8);ctx.lineTo(-16,3);ctx.lineTo(-13,13);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(10,11);ctx.lineTo(16,6);ctx.lineTo(14,17);ctx.closePath();ctx.fill();
  // Máscara quebrada
  ctx.fillStyle='#252c35';ctx.beginPath();ctx.moveTo(-6,2);ctx.lineTo(-3,-3);ctx.lineTo(4,-3);ctx.lineTo(7,2);ctx.lineTo(6,9);ctx.lineTo(1,13);ctx.lineTo(-6,9);ctx.closePath();ctx.fill();
  ctx.fillStyle='#7b8990';ctx.beginPath();ctx.moveTo(-3,-1);ctx.lineTo(3,-2);ctx.lineTo(5,3);ctx.lineTo(1,5);ctx.lineTo(-4,3);ctx.closePath();ctx.fill();
  ctx.fillStyle='#d0c8b8';ctx.fillRect(-3,3,2,1);ctx.fillRect(2,3,2,1);
  // Túnica de vidrio con una fractura central y faldón angular
  ctx.fillStyle='#46535e';ctx.beginPath();ctx.moveTo(-7,10);ctx.lineTo(-3,12);ctx.lineTo(0,10);ctx.lineTo(4,12);ctx.lineTo(7,10);ctx.lineTo(6,20);ctx.lineTo(10,25);ctx.lineTo(4,24);ctx.lineTo(0,26);ctx.lineTo(-4,24);ctx.lineTo(-10,25);ctx.lineTo(-6,20);ctx.closePath();ctx.fill();
  ctx.fillStyle='#6d7b83';ctx.beginPath();ctx.moveTo(-4,13);ctx.lineTo(-1,12);ctx.lineTo(0,17);ctx.lineTo(-3,22);ctx.lineTo(-5,20);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#b7a982';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(1,11);ctx.lineTo(-1,16);ctx.lineTo(2,19);ctx.lineTo(0,24);ctx.stroke();
  ctx.fillStyle='#252c35';ctx.fillRect(-4,24,3,3);ctx.fillRect(3,24,3,3);
  ctx.restore();
}

// Dibuja al jefe (forma según tipo y fase), su barra de vida y los proyectiles.
function drawBoss(){
  if(!Game.currentLevel.isBoss) return;
  if(!Boss.alive && Boss.defeatTimer <= 0 && Boss.projectiles.length === 0 && !Boss.shockwaves.length && !Boss.clones.length && !Boss.pylons.length) return;
  const info = EMOTION_INFO[bossPhaseEmotion()];
  const flash = Boss.hitFlash > 0 && Math.floor(Boss.hitFlash/2)%2===0;
  const sx = Boss.x - Game.camera.x;
  const sy = Boss.y - Game.camera.y;
  const cx = sx + Boss.w/2, cy = sy + Boss.h/2;
  if(!Boss.alive && Boss.defeatTimer>0){
    const death=BOSS_PX_SPRITES.get(Boss.type,'east',0,bossPhaseEmotion(),'defeat');
    if(death){
      const progress=1-Boss.defeatTimer/(Boss.type==='final'?150:100);
      ctx.save();
      ctx.globalAlpha=Math.max(0,1-progress);
      ctx.translate(cx,sy+Boss.h*.5);
      ctx.scale(1+progress*.18,1-progress*.24);
      ctx.translate(-cx,-(sy+Boss.h*.5));
      ctx.drawImage(death,cx-death.width/2,sy-4,Boss.w*1.15,Boss.h*1.15);
      ctx.restore();
    }
    // El final se rompe en cuatro pulsos, uno por emoción, para que su
    // derrota tenga una silueta propia y no parezca un despawn.
    if(Boss.type==='final'){
      const pulse=1+Math.sin((150-Boss.defeatTimer)*.32)*.2;
      ctx.save();ctx.globalAlpha=Math.max(0,Boss.defeatTimer/150)*.35;
      ctx.strokeStyle='#d8c88f';ctx.lineWidth=2;
      for(let i=0;i<4;i++){
        const a=i*Math.PI/2+(150-Boss.defeatTimer)*.018;
        ctx.beginPath();ctx.moveTo(cx,sy+Boss.h*.45);
        ctx.lineTo(cx+Math.cos(a)*70*pulse,sy+Boss.h*.45+Math.sin(a)*42*pulse);ctx.stroke();
      }
      ctx.restore();
    }
  }
  if(Boss.alive){
    ctx.save();
    ctx.globalAlpha = Boss.tpAlpha;                      // teletransporte espejo/final
    // Telegrafía previa al disparo (Eco Menor / Final fase 1)
    if(Boss.state === 'shot_tell'){
      const k = Math.min(1, Boss.stateT / Math.max(1, Boss.shotTell || 22));
      const r = 42 - k * 24;
      ctx.strokeStyle = info.glow;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.45 + k * 0.45;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(6, r), 0, Math.PI*2);
      ctx.stroke();
      // Núcleo luminoso de disparo inminente
      ctx.fillStyle = '#fff5dc';
      ctx.globalAlpha = 0.25 + k * 0.65;
      ctx.beginPath();
      ctx.arc(cx, cy, 3 + k * 6, 0, Math.PI*2);
      ctx.fill();
      for(let i=0;i<4;i++){
        const a = Game.time*0.14 + i*(Math.PI/2);
        ctx.fillStyle = '#d2bd84';
        ctx.fillRect(cx + Math.cos(a)*r - 2, cy + Math.sin(a)*r - 2, 4, 4);
      }
      ctx.globalAlpha = Boss.tpAlpha;
    }
    // Telegrafía de embestida en el suelo (Guardián)
    if(Boss.state === 'charge_tell'){
      const dir = Boss.chargeDir || 1;
      const laneY = sy + Boss.h - 10;
      const pulse = 0.45 + 0.35 * Math.sin(Game.time*0.35);
      ctx.globalAlpha = pulse;
      for(let i=0;i<5;i++){
        const lx = cx + dir * (38 + i*26 + ((Game.time*2)%18));
        ctx.fillStyle = '#bd775d';
        ctx.fillRect(lx - 4, laneY, 8, 2);
        ctx.fillRect(lx + dir*3, laneY - 2, 3, 6);
      }
      ctx.globalAlpha = Boss.tpAlpha;
    }
    // v9.0 — INDICADOR DE SISMO: círculo pulsante + línea guía vertical donde caerá el Guardián
    if(Boss.state === 'slam_tell'){
      const ix = Boss.x + Boss.w/2 - Game.camera.x;
      const iy = Boss.slamTargetY - Game.camera.y;
      const k = Math.min(1, Boss.stateT / 34);
      ctx.globalAlpha = 0.24 + 0.2*k;
      ctx.strokeStyle = '#d2bd84';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(ix, sy + Boss.h);
      ctx.lineTo(ix, iy - 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.35 + 0.3*Math.sin(Game.time*0.3);
      ctx.strokeStyle = '#9b583e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(ix, iy - 2, 14 + 26*k, 5 + 9*k, 0, 0, Math.PI*2);
      ctx.stroke();
      ctx.globalAlpha = 0.15 + 0.15*Math.sin(Game.time*0.3);
      ctx.fillStyle = '#9b583e';
      ctx.fill();
      ctx.globalAlpha = Boss.tpAlpha;
    }
    if(Boss.state === 'resonance_tell'){
      const k=Math.min(1,Boss.stateT/38);
      ctx.globalAlpha=.22+.18*Math.sin(Game.time*.35);
      ctx.strokeStyle='#d8c88f';ctx.lineWidth=2;
      for(let i=0;i<4;i++){
        const a=i*Math.PI/2;
        ctx.beginPath();ctx.moveTo(cx,cy);
        ctx.lineTo(cx+Math.cos(a)*(26+82*k),cy+Math.sin(a)*(18+58*k));ctx.stroke();
      }
      ctx.globalAlpha=Boss.tpAlpha;
    }
    // P04: Aviso vertical de rayo celeste (30 ticks antes de caer)
    if(Boss.lightningTells && Boss.lightningTells.length){
      ctx.save();
      for(const lt of Boss.lightningTells){
        const lx = lt.x - Game.camera.x;
        const k = 1 - lt.timer / Math.max(1, lt.maxTimer || 30);
        ctx.globalAlpha = 0.25 + 0.55 * k;
        ctx.strokeStyle = lt.color || '#f59a75';
        ctx.lineWidth = 1 + Math.round(k * 2);
        ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, CFG.VIEW_H); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#fff5dc';
        ctx.fillRect(lx - 6, 6, 12, 4);
      }
      ctx.restore();
    }
    // P04: Contrajuego de Miedo contra Espejo Roto — destello sutil del destino de TP
    if(Boss.state === 'tp' && Boss.tpTargetX != null &&
       ((typeof Player !== 'undefined' && Player.emotion === 'miedo') || (Game.coopMode && typeof Player2 !== 'undefined' && Player2.emotion === 'miedo'))){
      ctx.save();
      const tx = Boss.tpTargetX + Boss.w/2 - Game.camera.x;
      const ty = (Boss.tpTargetY != null ? Boss.tpTargetY : Boss.y) + Boss.h/2 - Game.camera.y;
      ctx.globalAlpha = 0.35 + 0.25 * Math.sin(Game.time * 0.4);
      ctx.strokeStyle = '#ccaed8';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(tx - Boss.w/2 + 6, ty - Boss.h/2 + 6, Boss.w - 12, Boss.h - 12);
      ctx.setLineDash([]);
      ctx.restore();
    }
    ctx.globalAlpha = Boss.tpAlpha;
    if(Boss.type === 'menor') drawBossMenor(cx, cy, info, flash);
    else if(Boss.type === 'guardian') drawBossGuardian(sx, sy, info, flash);
    else if(Boss.type === 'espejo') drawBossEspejo(cx, cy, info, flash);
    else drawBossFinal(cx, cy, info, flash);

    // Enlace cristalino sutil entre Espejo/Final y sus clones activos
    if(Boss.clones.length){
      ctx.strokeStyle = 'rgba(170,180,173,0.22)';
      ctx.lineWidth = 1;
      for(const c of Boss.clones){
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(c.x - Game.camera.x + 9, c.y - Game.camera.y + 13);
        ctx.stroke();
      }
    }
    ctx.restore();

    // QTE interactivo de resonancia en fase final
    if(Boss.qte && Boss.qte.active){
      const k = Boss.qte.t / Boss.qte.maxT;
      const inSweet = k >= Boss.qte.hitStart && k <= Boss.qte.hitEnd;
      const sweetR = 34;
      const curR = 96 - k * 74;
      ctx.save();
      // Anillo objetivo fijo
      ctx.strokeStyle = inSweet ? '#d2bd84' : '#718078';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.arc(cx, cy, sweetR, 0, Math.PI*2); ctx.stroke();
      // Anillo que se contrae
      ctx.strokeStyle = inSweet ? '#f2ece1' : info.glow;
      ctx.lineWidth = inSweet ? 3 : 2;
      ctx.globalAlpha = 0.92;
      ctx.beginPath(); ctx.arc(cx, cy, Math.max(10, curR), 0, Math.PI*2); ctx.stroke();
      // Aviso legible al pie de la arena
      const bw = 274, bh = 28, bx = CFG.VIEW_W/2 - bw/2, by = CFG.VIEW_H - 74;
      ctx.fillStyle = 'rgba(16,23,27,0.92)';
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = inSweet ? '#d2bd84' : '#586268';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, bw, bh);
      ctx.fillStyle = inSweet ? '#d2bd84' : '#f2ece1';
      ctx.font = 'bold 11px Silkscreen';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(inSweet ? '¡AHORA! PULSA [E] · RESONANCIA' : 'PULSA [E] AL CERRAR EL ANILLO', CFG.VIEW_W/2, by + bh/2);
      ctx.restore();
    }

    // Barra de vida del jefe (mineral pixel-art, fases, hpTrail y ventana de castigo)
    const maxPhMap = { menor:3, guardian:3, espejo:3, final:4 };
    const totalPh = maxPhMap[Boss.type] || 3;
    const hpW = 248, hpH = 9;
    const hpX = CFG.VIEW_W/2 - hpW/2;
    const hpY = 48;
    ctx.fillStyle = 'rgba(16,23,27,0.90)';
    ctx.fillRect(hpX-4, hpY-4, hpW+8, hpH+8);
    ctx.strokeStyle = '#586268';
    ctx.lineWidth = 1;
    ctx.strokeRect(hpX-3, hpY-3, hpW+6, hpH+6);
    ctx.fillStyle = '#222e31';
    ctx.fillRect(hpX, hpY, hpW, hpH);
    const trailFill = Math.max(0, Math.min(1, (Boss.hpTrail ?? Boss.hp) / Boss.maxHp)) * hpW;
    ctx.fillStyle = '#d2bd84';
    ctx.fillRect(hpX, hpY, trailFill, hpH);
    const hpFill = Math.max(0, Math.min(1, Boss.hp / Boss.maxHp)) * hpW;
    ctx.fillStyle = info.primary;
    ctx.fillRect(hpX, hpY, hpFill, hpH);
    ctx.fillStyle = info.glow;
    ctx.fillRect(hpX, hpY, hpFill, 2);
    // Marcas divisorias de umbral de fase sobre la barra continua
    ctx.fillStyle = 'rgba(16,23,27,0.85)';
    for(let ph=1; ph<totalPh; ph++){
      const mx = Math.round(hpX + (hpW * ph) / totalPh);
      ctx.fillRect(mx, hpY, 1, hpH);
    }

    // Pips de fase a la derecha de la barra
    for(let ph=1; ph<=totalPh; ph++){
      const px = hpX + hpW + 10 + (ph-1)*10;
      const alivePh = ph <= (totalPh - Boss.phase + 1);
      ctx.fillStyle = alivePh ? info.glow : '#394045';
      ctx.fillRect(px, hpY+1, 6, 7);
    }
    // Escudo de emoción a la izquierda
    ctx.fillStyle = info.primary;
    ctx.fillRect(hpX - 16, hpY, 10, hpH);
    ctx.strokeStyle = '#d2bd84';
    ctx.strokeRect(hpX - 16, hpY, 10, hpH);

    ctx.fillStyle = '#f2ece1';
    ctx.font = '11px Silkscreen';
    ctx.textAlign = 'center';
    const bossNames = { menor:'ECO MENOR', guardian:'GUARDIÁN DEL SILENCIO', espejo:'ESPEJO ROTO', final:'LA VOZ ORIGINAL' };
    ctx.fillText((bossNames[Boss.type]||'BOSS')+' · FASE '+Boss.phase+'/'+totalPh, CFG.VIEW_W/2, hpY - 8);
    if(Boss.state === 'recover'){
      ctx.fillStyle = '#d2bd84';
      ctx.font = '9px Silkscreen';
      ctx.fillText('VULNERABLE · DASH DE IRA', CFG.VIEW_W/2, hpY + hpH + 12);
    }
  }
  // ---- ondas de choque (Guardián/Final): cresta que corre por el suelo ----
  for(const w of Boss.shockwaves){
    const wx = w.x - Game.camera.x, wy = w.y - Game.camera.y;
    ctx.fillStyle = '#c9b8a0';
    ctx.beginPath();
    ctx.moveTo(wx-12, wy);
    ctx.quadraticCurveTo(wx, wy-20-w.r, wx+12, wy);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e89a5a';
    ctx.beginPath();
    ctx.moveTo(wx-7, wy);
    ctx.quadraticCurveTo(wx, wy-13-w.r, wx+7, wy);
    ctx.closePath(); ctx.fill();
  }
  // ---- clones espejo (Espejo/Final): silueta fantasmal del jugador ----
  for(const c of Boss.clones){
    const cxp = c.x - Game.camera.x, cyp = c.y - Game.camera.y;
    const ci = EMOTION_INFO[c.emotion] || EMOTION_INFO.ira;
    const a = 0.45 + c.flicker + Math.sin(Game.time*0.25)*0.08;
    ctx.globalAlpha = Math.max(0.15, a);

    // v11 — TELL de embestida: el clon se QUIEBRA (parpadeo blanco,
    // líneas de grieta) durante 26 frames antes de lanzarse.
    if(c.lungeTell > 0){
      const tellK = 1 - c.lungeTell/26;
      ctx.globalAlpha = 0.5 + Math.abs(Math.sin(Game.time*0.6))*0.4;
      // líneas de grieta alrededor
      ctx.strokeStyle = '#d8d0bd';
      ctx.lineWidth = 1.5;
      for(let g=0; g<5; g++){
        const ga = (g/5)*Math.PI*2 + Game.time*0.1;
        ctx.beginPath();
        ctx.moveTo(cxp+9 + Math.cos(ga)*8, cyp+13 + Math.sin(ga)*8);
        ctx.lineTo(cxp+9 + Math.cos(ga)*(14+tellK*8), cyp+13 + Math.sin(ga)*(14+tellK*8));
        ctx.stroke();
      }
    }
    // v11 — estela de la embestida
    if(c.lungeT > 0){
      ctx.globalAlpha = 0.30;
      ctx.strokeStyle = '#aab4ad';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cxp+9 - c.lungeVx*3, cyp+13 - c.lungeVy*3);
      ctx.lineTo(cxp+9, cyp+13);
      ctx.stroke();
    }

    if(Boss.type === 'espejo'){
      drawMirrorClone(cxp, cyp, Math.max(0.2,a), c.facing || 1);
    } else {
      ctx.globalAlpha = Math.max(0.15, a);
      ctx.fillStyle = ci.primary;
      ctx.beginPath(); ctx.arc(cxp+9, cyp+8, 8, Math.PI, 0); ctx.fill();
      ctx.fillRect(cxp+1, cyp+8, 16, 18);
      ctx.beginPath();ctx.moveTo(cxp+1,cyp+26);
      for(let i=0;i<=4;i++) ctx.lineTo(cxp+1+i*4,cyp+26+Math.sin(Game.time*0.2+i)*2);
      ctx.lineTo(cxp+17,cyp+26);ctx.closePath();ctx.fill();
      ctx.fillStyle='#f4e8d0';ctx.fillRect(cxp+4,cyp+6,3,1.5);ctx.fillRect(cxp+11,cyp+6,3,1.5);
      ctx.fillStyle='#d8d0bd';ctx.globalAlpha=Math.max(0.1,a*0.5);ctx.fillRect(cxp+11,cyp+2,2,18);ctx.globalAlpha=1;
    }
  }
  // ---- pilares de silencio (Guardián fase 3) + su anillo pulsante ----
  for(const py of Boss.pylons){
    const px = py.x - Game.camera.x, pyy = py.y - Game.camera.y;
    // pilar de piedra
    ctx.fillStyle = '#54483c';
    ctx.fillRect(px-7, pyy-48, 14, 48);
    ctx.fillStyle = '#3a322a';
    ctx.fillRect(px-7, pyy-48, 14, 4);
    ctx.fillRect(px-9, pyy-6, 18, 6);
    // orbe superior que late
    const beat = 5 + Math.sin(Game.time*0.15)*2;
    ctx.fillStyle = '#9a8ac4';
    ctx.beginPath(); ctx.arc(px, pyy-52, beat, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#c4b5e8';
    ctx.beginPath(); ctx.arc(px, pyy-52, beat*0.5, 0, Math.PI*2); ctx.fill();
    // anillo de silencio expandiéndose
    if(py.ring > 0){
      ctx.strokeStyle = '#c4b5e8';
      ctx.globalAlpha = Math.max(0, 1 - py.ring/110);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(px, pyy-20, py.ring, py.ring*0.7, 0, 0, Math.PI*2);
      ctx.stroke();
      ctx.globalAlpha = 1; ctx.lineWidth = 1;
    }
  }
  for(const proj of Boss.projectiles){
    const psx = proj.x - Game.camera.x;
    const psy = proj.y - Game.camera.y;
    if(proj.type === 'lightning'){
      ctx.fillStyle = proj.color;
      ctx.globalAlpha = 0.5;
      ctx.fillRect(psx-2, 0, 4, psy);
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = proj.color;
    ctx.globalAlpha = 0.4;
    ctx.beginPath();
    ctx.arc(psx, psy, proj.r+3, 0, Math.PI*2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(psx, psy, proj.r, 0, Math.PI*2);
    ctx.fill();
    ctx.fillStyle = '#d8d0bd';
    ctx.beginPath();
    ctx.arc(psx, psy, proj.r*0.4, 0, Math.PI*2);
    ctx.fill();
  }
}

// Dibuja todas las partículas vivas (polvo, chispas, humo...) v13.29.
// v9.2: ahora vive en el pool (11_particles.js). Game.particles es
// un buffer legacy: syncLegacyParticles() lo vuelca al pool en
// update(), pero por si queda algo, también lo dibujamos aquí.
// v13.29: Formas más variadas (círculos, cuadrados, rombos), estelas
// de velocidad, y tintado emocional para chispas de dash/ataque.
function drawParticles(){
  // 1) Pool (fuente principal)
  forEachActiveParticle((p) => {
    const sx = Math.round(p.x - Game.camera.x);
    const sy = Math.round(p.y - Game.camera.y);
    const alpha = Math.min(1, p.life/p.maxLife);
    ctx.globalAlpha = alpha;

    // Determinar tipo de partícula por color/tamaño
    const isSpark = p.color.startsWith('#ff') || p.color.startsWith('#f0') || p.color.startsWith('#e8'); // cálidos = chispas
    const isDust  = p.size <= 2 && (p.color === '#6b5b4b' || p.color === '#8b7b6b' || p.color === '#5a4a3a');
    const isEmotionalBurst = p.size >= 3 && p.maxLife > 40;

    if(isSpark && !isDust){
      // CHISPAS: rombo alargado en dirección de velocidad
      const vlen = Math.sqrt(p.vx*p.vx + p.vy*p.vy);
      if(vlen > 0.5){
        const angle = Math.atan2(p.vy, p.vx);
        const len = Math.max(p.size, vlen * 0.8);
        ctx.fillStyle = p.color;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.moveTo(len, 0);
        ctx.lineTo(0, p.size/2);
        ctx.lineTo(-len*0.3, 0);
        ctx.lineTo(0, -p.size/2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        // chispa estática: cuadrado con brillo central
        ctx.fillStyle = p.color;
        ctx.fillRect(sx - p.size/2, sy - p.size/2, p.size, p.size);
        ctx.fillStyle = '#fff8d0';
        ctx.fillRect(sx, sy, 1, 1);
      }
    } else if(isEmotionalBurst){
      // EXPLOSIÓN EMOCIONAL: anillo expandiéndose + partículas centrales
      const progress = 1 - p.life/p.maxLife;
      const ringR = Math.max(2, p.size * progress * 2);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(sx, sy, ringR, 0, Math.PI*2);
      ctx.fill();
      // centro
      ctx.fillStyle = '#fff';
      ctx.globalAlpha = alpha * 0.6;
      ctx.fillRect(sx-1, sy-1, 2, 2);
    } else {
      // POLVO/HUMO: círculo suave con alpha degradado
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(1, p.size/2), 0, Math.PI*2);
      ctx.fill();
    }
  });
  // 2) Legacy (por si algún módulo añadió a Game.particles directamente)
  for(const p of Game.particles){
    const sx = Math.round(p.x - Game.camera.x);
    const sy = Math.round(p.y - Game.camera.y);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.min(1, p.life/p.maxLife);
    ctx.fillRect(sx, sy, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

// ============================================================
// v13.24 — Agente B (Director de Arte/UX): 4 mejoras de render
// implementadas SOLO en 14_render.js sobre el build v13.23.
// Lee p.emotion ('ira'|'calma'|'miedo'|'alegria'), p.fearReleaseTimer
// y p.tomásTableau con guardias (los define el Agente D en 07_player.js).
// ============================================================

// --- Mejora 1: CABELLO POR FORMA -----------------------------------------
// Silueta del cabello bifurcada por p.emotion ANTES que el color, para
// que la emoción se lea por la forma sin importar la luz. Conserva el
// tintado de color existente (PALETTES[emotion].hair / hairSh).
//   ira     = erizado (puntas hacia arriba/fuera)
//   calma   = lacio y largo (caído, más largo)
//   miedo   = recogido y tembloroso (replegado, jitter leve)
//   alegria = suelto y ondulado (ondas)
// Se ancla a la cabeza del sprite con la MISMA métrica que drawNara
// (NARA_DRAW_SCALE, baseline 34 RLE / 38 PNG) y aplica el mismo
// deformador squash/stretch/tilt que el cuerpo, dibujándose encima.
function drawNaraHairOverlay(ctx, p, sx, sy, alpha, scale, fx){
  const P = PALETTES[p.emotion] || PALETTES.ira;
  if(!P) return;
  const drawScale = scale == null ? 1 : scale;
  const s = NARA_DRAW_SCALE * drawScale;
  const pngActive = (typeof NARA_PNG !== 'undefined') && NARA_PNG.loaded;
  const baseline  = pngActive ? 38 : 34;
  const hitH = (p.state === 'crouch') ? (CFG.CROUCH_H || 16) : 26;
  const footY = sy + hitH * drawScale;
  const cx = sx + 9 * drawScale;                 // NARA_HITBOX_W/2 = 9
  const spriteTopY = footY - baseline * s;
  const headTopY = spriteTopY + 5 * s;           // la cabeza arranca ~5px del borde sup.
  const headCx = cx;
  const t = Game.time;
  const face = p.facing >= 0 ? 1 : -1;           // dirección de mira (asimetrías)
  const hair = P.hair, hairSh = P.hairSh;

  ctx.save();
  ctx.globalAlpha *= (alpha == null ? 1 : alpha);
  ctx.imageSmoothingEnabled = false;
  // Mismo deformador que drawNara (anclaje a los pies) para que el pelo
  // acompañe squash/stretch/tilt del cuerpo.
  if(fx && (fx.squash || fx.stretch || fx.tilt)){
    const sq = fx.squash || 0, st = fx.stretch || 0;
    const sx2 = 1 + 0.34*sq - 0.12*st;
    const sy2 = 1 - 0.36*sq + 0.16*st;
    ctx.translate(cx, footY);
    if(fx.tilt) ctx.rotate(Math.max(-0.16, Math.min(0.16, fx.tilt)));
    ctx.scale(sx2, sy2);
    ctx.translate(-cx, -footY);
  }

  if(p.emotion === 'ira'){
    // ERIZADO: banda superior + mechones laterales + 5 puntas hacia arriba.
    ctx.fillStyle = hair;
    ctx.fillRect(Math.round(headCx - 7*s), Math.round(headTopY), Math.round(14*s), Math.round(3*s));
    ctx.fillRect(Math.round(headCx - 8*s), Math.round(headTopY + 1*s), Math.round(2*s), Math.round(5*s));
    ctx.fillRect(Math.round(headCx + 6*s), Math.round(headTopY + 1*s), Math.round(2*s), Math.round(5*s));
    ctx.fillStyle = hairSh;
    const spikes = [7, 5, 8, 5, 6];              // altitudes relativas (px pre-escala)
    for(let i=0;i<5;i++){
      const bx = headCx + (-6 + i*3) * s;
      const h = spikes[i] * s;
      ctx.beginPath();
      ctx.moveTo(bx, Math.round(headTopY));
      ctx.lineTo(bx + Math.round(2*s), Math.round(headTopY));
      ctx.lineTo(bx + Math.round(1*s), Math.round(headTopY - h));
      ctx.closePath();
      ctx.fill();
    }
  } else if(p.emotion === 'calma'){
    // LACIO Y LARGO: banda + mechones largos cayendo por los hombros
    // (más largo que el resto). Mechón trasero (opuesto a la cara) más largo.
    ctx.fillStyle = hair;
    ctx.fillRect(Math.round(headCx - 8*s), Math.round(headTopY), Math.round(16*s), Math.round(4*s));
    ctx.fillRect(Math.round(headCx - 8*s), Math.round(headTopY), Math.round(3*s), Math.round(16*s));
    ctx.fillRect(Math.round(headCx + 5*s), Math.round(headTopY), Math.round(3*s), Math.round(16*s));
    const backX = headCx - face * 7 * s;
    ctx.fillStyle = hairSh;
    ctx.fillRect(Math.round(backX), Math.round(headTopY + 2*s), Math.round(3*s), Math.round(20*s));
  } else if(p.emotion === 'miedo'){
    // RECOGIDO Y TEMBLOROSO: silueta compacta (replegada) + jitter leve.
    // Sin mechones largos: pelo tirado atrás con un moño pequeño encima.
    const jx = Math.sin(t * 1.7) * 0.6 * s;       // temblor horizontal sutil
    const jy = Math.sin(t * 2.1 + 1.0) * 0.4 * s; // temblor vertical
    ctx.fillStyle = hair;
    ctx.fillRect(Math.round(headCx - 6*s + jx), Math.round(headTopY + jy), Math.round(12*s), Math.round(3*s));
    ctx.fillStyle = hairSh;
    ctx.fillRect(Math.round(headCx - 3*s + jx), Math.round(headTopY - 3*s + jy), Math.round(6*s), Math.round(4*s));
    ctx.fillRect(Math.round(headCx + 5*s + jx), Math.round(headTopY + jy), Math.round(1*s), Math.round(4*s));
  } else if(p.emotion === 'alegria'){
    // SUELTO Y ONDULADO v13.29: banda + mechones de longitud media con borde
    // ondulado más definido y rebote vertical animado.
    ctx.fillStyle = hair;
    ctx.fillRect(Math.round(headCx - 7*s), Math.round(headTopY), Math.round(14*s), Math.round(3*s));
    // mechones principales con onda animada
    for(let side=-1; side<=1; side+=2){
      const baseX = headCx + side * 5 * s;
      const top = headTopY + 3*s;
      // 2 mechones por lado
      for(let i=0; i<2; i++){
        const h = (10 + Math.sin(t*0.2 + i*2 + (side>0?0:Math.PI)) * 3) * s;
        ctx.fillRect(Math.round(baseX - side*i*2*s), Math.round(top), Math.round(3*s), Math.round(h));
      }
    }
    // brillos en el cabello (rebote suave)
    ctx.fillStyle = hairSh;
    const shineX = headCx + Math.sin(t*0.1) * 3 * s;
    ctx.fillRect(Math.round(shineX - 2*s), Math.round(headTopY + 0.5*s), Math.round(4*s), Math.round(1*s));
    ctx.fillRect(Math.round(shineX - 1*s), Math.round(headTopY + 1.5*s), Math.round(2*s), Math.round(1*s));
  } else {
    // emoción desconocida (p. ej. 'tristeza' alias de calma): banda neutra.
    ctx.fillStyle = hair;
    ctx.fillRect(Math.round(headCx - 6*s), Math.round(headTopY), Math.round(12*s), Math.round(3*s));
  }

  ctx.restore();
}

// --- Mejoras 3 y 4: TOMÁS (Recuerdo) -------------------------------------
// Presencia translúcida cálida (lavanda contenida). NO es un fantasma
// que sustituye al hermano ni que cura: sólo acompaña.
//   - drawTomasMemory(... 'tableau')  : 1 frame en el pico de un salto
//     decisivo (p.tomásTableau === true). Mano en el hombro de Nara.
//   - drawTomasMemory(... 'presence') : durante Miedo activo y 1 frame
//     más tras soltar Miedo (p.fearReleaseTimer >= -1). Sombra junto a
//     Nara, más suave que el tableau. Se recoge, no se despide.
// Sin texto, sin pausa, sin glow. Lavanda mineral apagada.
function drawTomasMemory(ctx, p, sx, sy, mode, alpha, scale){
  const drawScale = scale == null ? 1 : scale;
  const s = NARA_DRAW_SCALE * drawScale;
  const pngActive = (typeof NARA_PNG !== 'undefined') && NARA_PNG.loaded;
  const baseline  = pngActive ? 38 : 34;
  const hitH = (p.state === 'crouch') ? (CFG.CROUCH_H || 16) : 26;
  const footY = sy + hitH * drawScale;
  const cx = sx + 9 * drawScale;
  const spriteTopY = footY - baseline * s;
  const headTopY = spriteTopY + 5 * s;
  const shoulderY = headTopY + 9 * s;            // hombro de Nara (cuello/torso alto)
  const t = Game.time;

  // Tomás se sitúa "junto a Nara", lado OPUESTO a su mirada (detrás de ella).
  const side = -p.facing;
  const tomasCx = cx + side * 14 * s;

  // Paleta lavanda contenida (mineral, NO neón, NO glow).
  const bodyCol = '#8e80aa';   // lavanda apagada
  const bodyHi  = '#a89ac0';   // lavanda un poco más clara (volumen, no brillo)
  const handCol = '#b8a8c8';   // mano: lavanda cálida suave

  const isTableau = mode === 'tableau';
  const baseA = isTableau ? 0.55 : 0.34;         // tableau más presente, presencia suave
  const bob = isTableau ? 0 : Math.sin(t * 0.05) * 0.5 * s;

  ctx.save();
  ctx.globalAlpha *= baseA * (alpha == null ? 1 : alpha);
  ctx.imageSmoothingEnabled = false;

  // --- silueta de Tomás (pixel-art, fillRect) ---
  ctx.fillStyle = bodyCol;
  ctx.fillRect(Math.round(tomasCx - 4*s), Math.round(headTopY + bob), Math.round(8*s), Math.round(8*s));            // cabeza
  ctx.fillRect(Math.round(tomasCx - 5*s), Math.round(headTopY + 8*s + bob), Math.round(10*s), Math.round(16*s));    // torso alto y delgado
  ctx.fillStyle = bodyHi;
  ctx.fillRect(Math.round(tomasCx - 5*s), Math.round(headTopY + 8*s + bob), Math.round(2*s), Math.round(16*s));     // hilight lateral

  if(isTableau){
    // BRAZO extendido hacia el hombro de Nara (mano en el hombro).
    const armStartX = tomasCx - side * 4 * s;    // hombro cercano de Tomás
    const armEndX   = cx + (-side) * 6 * s;      // hombro de Nara (lado cercano)
    const armY      = shoulderY + bob;
    ctx.fillStyle = bodyCol;
    const ax = Math.min(armStartX, armEndX);
    const aw = Math.abs(armEndX - armStartX) + 2*s;
    ctx.fillRect(Math.round(ax), Math.round(armY), Math.round(aw), Math.round(2*s));     // brazo
    ctx.fillStyle = handCol;
    ctx.fillRect(Math.round(armEndX - 1*s), Math.round(armY - 1*s), Math.round(3*s), Math.round(3*s)); // mano
  } else {
    // presencia: sombra junto a Nara, sin brazo explícito. Ligera banda
    // de "recogimiento" a la altura del pecho.
    ctx.fillStyle = bodyHi;
    ctx.fillRect(Math.round(tomasCx - 4*s), Math.round(shoulderY + 4*s + bob), Math.round(8*s), Math.round(2*s));
  }

  ctx.restore();
}

// El Recuerdo de Tomás aparece junto a Nara solo en el instante de activar
// Miedo; no queda como una silueta permanente durante todo el nivel.
function tomasMemoryVisible(p){
  return p.emotion === 'miedo' && p.emotionPulseTimer > 0;
}

function emotionPulseAlpha(p){
  if(!p||p.emotionPulseTimer<=0)return 0;
  return Math.min(1,p.emotionPulseTimer/20);
}

// Dibuja al jugador sin sombra de contacto; conserva sus efectos y su sprite.
function drawPlayer(p){
  if(!p.dead || p.deathTimer>20){
    const sx = p.x - Game.camera.x;
    const sy = p.y - Game.camera.y;
    const alpha = p.dead ? (p.deathTimer/35) : (p.invuln>0 ? (Math.floor(p.invuln/3)%2===0?0.4:1) : 1);
    const info = EMOTION_INFO[p.emotion];
    if(Game.rebuildEffect > 0 && !p.isP2){
      const r = (60 - Game.rebuildEffect) * 2;
      ctx.strokeStyle = '#c99070';
      ctx.globalAlpha = (Game.rebuildEffect/60) * 0.8;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sx+p.w/2, sy+p.h/2, r, 0, Math.PI*2);
      ctx.stroke();
      ctx.globalAlpha = (Game.rebuildEffect/60) * 0.4;
      ctx.beginPath();
      ctx.arc(sx+p.w/2, sy+p.h/2, r*1.5, 0, Math.PI*2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // P2 indicator
    // v9.3 — En el motor PNG no se aplica P2_LOOK (recoloreo), así que
    // añadimos un aro apagado alrededor de P2 para que se distinga de P1
    // aunque ambos usen el mismo sprite. El aro sigue al personaje.
    if(p.isP2){
      ctx.fillStyle = '#5c7880';
      ctx.globalAlpha = 0.6;
      ctx.fillRect(sx-2, sy-8, p.w+4, 2);
      ctx.globalAlpha = 1;
    }
    // La bufanda de energía aparece al activar una emoción y se desvanece;
    // la prenda del sprite base permanece sin cambios.
    const pulseAlpha=emotionPulseAlpha(p);
    if(pulseAlpha>0 && p.scarf && p.scarf.length > 2){
      const P = PALETTES[p.emotion] || PALETTES.ira;
      ctx.save();
      ctx.globalAlpha = alpha * pulseAlpha * 0.95;
      for(let i=1;i<p.scarf.length;i++){
        const s = Math.max(2, 4 - Math.floor(i/2));
        ctx.fillStyle = i%2===0 ? P.scarf : P.scarfSh;
        ctx.fillRect(Math.round(p.scarf[i].x - Game.camera.x - s/2),
                     Math.round(p.scarf[i].y - Game.camera.y - s/2), s, s);
      }
      ctx.restore();
    }
    // v4.0: fantasmas (afterimages) del dash
    for(const g of p.trail){
      drawNara(ctx, g.x - Game.camera.x, g.y - Game.camera.y, g.state, g.frame,
        g.emotion, g.facing, alpha * 0.3 * (g.life/g.maxLife), 1, Game.accessory);
    }
    // v4.0: deformación (squash/stretch/tilt) + ciclo de carrera real
    // v9.4 — Eliminado el "bob" vertical artificial de 1px durante
    // idle. Era un Math.sin > 0.55 que producía un parpadeo vertical
    // sutil: el personaje subía y bajaba 1px cada ~2s. La respiración
    // ya está en los 4 frames del GIF idle; el bob extra no aportaba
    // nada y rompía la sensación de "anclado al suelo".
    const isHitFlashing = p.hitFlash > 0 && (p.hitFlash >= 6 || p.hitFlash % 2 === 1);
    const activeFlashColor = (p.hitFlash % 2 === 1 && p.hitFlashSecondaryColor)
      ? p.hitFlashSecondaryColor
      : (p.hitFlashColor || '#fff5dc');
    const fx = {
      squash: p.squash || 0,
      stretch: p.stretch || 0,
      tilt: p.state==='run' ? Math.max(-0.12, Math.min(0.12, p.vx*0.028))
          : (p.state==='dash' ? p.facing*0.08 : 0),
      bob: 0,
      hitFlashColor: isHitFlashing ? activeFlashColor : null,
      hitFlashAlpha: isHitFlashing ? Math.min(0.92, 0.48 + (p.hitFlash / 10) * 0.44) : 0,
    };
    const animFrame = (p.state==='run' || p.state==='walk') ? p.runCycle
                    : (p.state==='crouch' ? p.crouchFrame : p.animTime);
    // v7.0 — secuencia de salida: el jugador se encoge y desvanece al ser
    // absorbido por la puerta (fases 'absorb'/'fade' de Game.exitAnim).
    let drawAlpha = alpha, drawScale = 1;
    if(Game.exitAnim && Game.exitAnim.player === p){
      const A = Game.exitAnim;
      if(A.phase === 'absorb'){ drawScale = Math.max(0.06, 1 - A.k); drawAlpha = alpha * Math.max(0.1, 1 - A.k); }
      else if(A.phase === 'fade'){ drawAlpha = alpha * Math.max(0, 1 - A.k); }
    }
    // v5.0: P2 tiene look propio (azul) para distinguirlo de un vistazo
    // Brillo de impacto (hitFlash) con tinte de silueta + filtro de luminosidad
    if(isHitFlashing){
      ctx.save();
      ctx.filter = 'brightness(2.5) contrast(1.15) saturate(0.25)';
      drawNara(ctx, sx, sy, p.state, animFrame, p.emotion, p.facing, Math.max(0.88, drawAlpha), drawScale,
        p.isP2 ? P2_LOOK : Game.accessory, fx);
      ctx.restore();
    } else {
      drawNara(ctx, sx, sy, p.state, animFrame, p.emotion, p.facing, drawAlpha, drawScale,
        p.isP2 ? P2_LOOK : Game.accessory, fx);
    }
    // El pelo base sigue teñido por la emoción activa. El mechón/silueta
    // gráfica extra solo aparece durante el pulso de activación.
    const pulse=emotionPulseAlpha(p);
    if(pulse>0)drawNaraHairOverlay(ctx, p, sx, sy, drawAlpha*pulse, drawScale, fx);
    // Destello pixel-art del brillo de impacto sobre Nara
    if(p.hitFlash > 0){
      const hitK = Math.min(1, p.hitFlash / 10);
      const flashCol = p.hitFlashColor || '#fff5dc';
      const hcx = Math.round(sx + p.w * 0.5);
      const hcy = Math.round(sy + p.h * 0.45);
      const arm = Math.round(10 + (1 - hitK) * 10);
      ctx.save();
      ctx.globalAlpha = 0.35 * hitK;
      ctx.fillStyle = flashCol;
      ctx.beginPath();
      ctx.arc(hcx, hcy, Math.round(11 + (1 - hitK) * 7), 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.85 * hitK;
      ctx.fillStyle = '#fff5dc';
      ctx.fillRect(hcx - arm, hcy - 1, arm * 2, 2);
      ctx.fillRect(hcx - 1, hcy - arm, 2, arm * 2);
      ctx.fillStyle = flashCol;
      ctx.fillRect(hcx - 3, hcy - 3, 6, 6);
      ctx.restore();
    }
    // Tomás (Recuerdo): tableau (1 frame, p.tomásTableau) tiene prioridad;
    // si no, presencia mientras dure Miedo + 1 frame de gracia al soltar.
    if(p.tomásTableau === true){
      drawTomasMemory(ctx, p, sx, sy, 'tableau', drawAlpha, drawScale);
    } else if(tomasMemoryVisible(p)){
      drawTomasMemory(ctx, p, sx, sy, 'presence', drawAlpha*pulse, drawScale);
    }
  }
}

// Actualiza las barras de cooldown de dash de la UI HTML según la emoción activa.
function drawHUDCooldowns(){
  const emOrder = ['ira','calma','miedo','alegria'];
  emOrder.forEach((em)=>{
    const bar = document.getElementById('cd-'+em);
    if(!bar) return;
    let fill = 1;
    if(em === 'ira'){
      fill = 1 - (Player.dashCooldown / (CFG.DASH_COOLDOWN - (Game.upgrades.cooldown||0)*4));
      if(Player.dashTimer > 0) fill = 1;
    }
    bar.style.transform = `scaleX(${Math.max(0,fill)})`;
  });
}

// Carteles compactos, planos y anclados al suelo real del nivel.
function drawTutorialSigns(){
  ctx.save();
  const players = typeof getActivePlayers === 'function' ? getActivePlayers() : [Player];
  for(const sign of Game.tutorialSigns||[]){
    const x=sign.worldX-Game.camera.x,y=sign.groundY-Game.camera.y;
    if(x<-24||x>CFG.VIEW_W+24) continue;
    ctx.fillStyle='#51443a';ctx.fillRect(x-2,y-34,4,34);
    ctx.fillStyle='#665244';ctx.fillRect(x-17,y-52,34,22);
    ctx.fillStyle='#c8b27d';ctx.fillRect(x-14,y-49,28,16);
    ctx.fillStyle='#3b3630';ctx.font='bold 9px Silkscreen';ctx.textAlign='center';
    ctx.fillText('E',x,y-38);
    let near = false;
    for(const p of players){
      if(p && !p.dead && Math.abs((p.x+p.w/2) - sign.worldX) < 64 && Math.abs((p.y+p.h/2) - sign.groundY) < 64){
        near = true; break;
      }
    }
    if(near){
      ctx.fillStyle='#e2d2ac';
      ctx.globalAlpha=0.75 + Math.sin(Game.time*0.18)*0.25;
      ctx.font='7px Silkscreen';
      ctx.fillText('LEER',x,y-58);
      ctx.globalAlpha=1;
    }
  }
  ctx.restore();
}

// FUNCIÓN MAESTRA de dibujo: ordena fondo -> clima atrás -> tren -> tiles -> decor -> guías -> entidades -> jugadores -> partículas -> clima frente -> niebla -> paneles.
function render(){
  if(typeof updateLevelTimerHUD === 'function') updateLevelTimerHUD();
  ctx.fillStyle = '#131726';
  ctx.fillRect(0,0,CFG.VIEW_W,CFG.VIEW_H);
  if(Game.state === 'menu'){ drawMenuBackground(); return; }
  // Las escenas narrativas ya dibujan sus propios personajes en sus viñetas.
  // No renderizar el mundo jugable detrás evita que Nara aparezca duplicada.
  if(Game.state === 'cinematic' || Game.state === 'story') return;
  // v9.7 — Cinemática de recuerdo: dibuja la escena propia
  if(Game.state === 'memoryCinematic'){
    drawMemoryCinematic();
    return;
  }
  // Bestiario: dibuja UI sobre fondo oscuro
  if(Game.state === 'bestiary'){
    if(typeof drawBestiaryUI === 'function') drawBestiaryUI();
    return;
  }
  // v11 — Intro de jefe: el mundo se dibuja debajo y el overlay encima
  if(Game.state === 'bossIntro'){
    if(Game.currentLevel){
      drawBackground();
      if(typeof drawWeatherParticles === 'function') drawWeatherParticles(ctx, Game.camera.x, Game.camera.y, CFG.VIEW_W, CFG.VIEW_H, 'back');
      drawTrain();
      drawTiles();
      // v13.24 — GAP A: olas minerales de Ira-sobre-agua-Calma (definidas en
      // 08_tiles.js). ctx es const top-level de este archivo, accesible.
      if(typeof drawMineralWaves === 'function') drawMineralWaves();
      drawGroundDecor();
      drawGuides();
      drawTutorialSigns();
      drawFragments();
      drawEchoes();
      drawParticles();
      if(typeof drawWeatherParticles === 'function') drawWeatherParticles(ctx, Game.camera.x, Game.camera.y, CFG.VIEW_W, CFG.VIEW_H, 'front');
    }
    if(typeof drawBossIntro === 'function') drawBossIntro(ctx, CFG.VIEW_W, CFG.VIEW_H);
    return;
  }
  if(!Game.currentLevel) return;
  const shakeX = Game.camera.shake>0 ? (Math.random()-0.5)*Game.camera.shake : 0;
  const shakeY = Game.camera.shake>0 ? (Math.random()-0.5)*Game.camera.shake : 0;
  ctx.save();
  ctx.translate(shakeX, shakeY);
  drawBackground();
  if(typeof drawWeatherParticles === 'function') drawWeatherParticles(ctx, Game.camera.x, Game.camera.y, CFG.VIEW_W, CFG.VIEW_H, 'back');
  // v5.0: tren independiente (espacio-mundo, velocidad constante)
  drawTrain();
  drawTiles();
  // v13.24 — GAP A: olas minerales de Ira-sobre-agua-Calma (definidas en
  // 08_tiles.js). Se dibujan en world-space (dentro del ctx.save/translate
  // del shake) para seguir la cámara como el resto del nivel.
  if(typeof drawMineralWaves === 'function') drawMineralWaves();
  // v5.0: decoración interactiva del suelo (hierba, flores, hongos)
  drawGroundDecor();
  // v5.0: faroles-guía del nivel
  drawGuides();
  drawTutorialSigns();
  drawFragments();
  drawEchoes();
  // v13.27 — Pistas de fragmentos del Bestiario en coords de mundo
  if(typeof Bestiary !== 'undefined' && typeof Bestiary.drawHints === 'function'){
    Bestiary.drawHints();
  }
  // v13.28 — Lore Fragments: dibujar fragmentos ambientales
  if(typeof drawLoreFragments === 'function'){
    drawLoreFragments();
  }
  drawBoss();
  // v11 — NPC del hermano (detrás de Nara: ella pasa por delante)
  if(typeof SocialWorld !== 'undefined') SocialWorld.draw();
  if(typeof drawBrotherNPC === 'function') drawBrotherNPC();
  for(const p of getActivePlayers()) drawPlayer(p);
  drawParticles();
  if(typeof drawImpactRings === 'function') drawImpactRings(ctx);
  if(typeof drawWeatherParticles === 'function') drawWeatherParticles(ctx, Game.camera.x, Game.camera.y, CFG.VIEW_W, CFG.VIEW_H, 'front');
  // v13.21 — Textos flotantes de combate (coords de mundo, dentro
  // del bloque con shake aplicado para que se muevan con la cámara).
  if(typeof drawFloatingTexts === 'function') drawFloatingTexts(ctx);
  if(Player.emotionBlend < 1){
    const info = EMOTION_INFO[Player.emotion];
    ctx.fillStyle = info.glow;
    ctx.globalAlpha = (1-Player.emotionBlend)*0.15;
    ctx.fillRect(0,0,CFG.VIEW_W,CFG.VIEW_H);
    ctx.globalAlpha = 1;
  }
  // v4.0: niebla ambiental inferior contenida (el clima dinámico aporta profundidad por capas)
  {
    const info = EMOTION_INFO[Player.emotion];
    ctx.globalAlpha=0.15;
    ctx.fillStyle = info.fog;
    ctx.fillRect(0, CFG.VIEW_H*0.62, CFG.VIEW_W, CFG.VIEW_H*0.38);
    ctx.globalAlpha=1;
  }
  ctx.restore();
  // v13.21 — Overlays de game feel (coords de pantalla, sin shake):
  // viñeta de daño, aviso pulsante de vida baja. Se dibujan sobre
  // el mundo pero por debajo de los paneles grandes (guías/FPS).
  if(typeof drawDamageVignette === 'function') drawDamageVignette(ctx);
  // v7.0 — fundido de la secuencia de salida (fase 'absorb' suave / 'fade' total)
  if(Game.exitAnim){
    const A = Game.exitAnim;
    const a = A.phase === 'fade' ? A.k*0.92 : (A.phase === 'absorb' ? A.k*0.3 : 0);
    if(a > 0){
      ctx.fillStyle = 'rgba(8,6,12,'+a.toFixed(3)+')';
      ctx.fillRect(0,0,CFG.VIEW_W,CFG.VIEW_H);
    }
  }
  // v5.0: panel grande de ayuda del farol-guía más cercano
  drawGuidePanels();
  if(Game.settings.showFps){
    ctx.fillStyle = '#e89a5a';
    ctx.font = '11px Silkscreen';
    ctx.textAlign = 'left';
    ctx.fillText('FPS: '+Game.fps, 8, CFG.VIEW_H-8);
  }
  // v9.2 — Modo depuración: hitbox, velocidad, estado del jugador.
  // Solo se dibuja si Game.settings.debugMode === true.
  if(Game.settings.debugMode){
    drawDebugOverlay();
  }
}

// v9.2 — Superposición de depuración: muestra la hitbox de cada
// jugador, su velocidad, estado, emoción y los rectángulos de
// daño del jefe en vivo. Útil para reproducir bugs de física y
// reportarlos con información concreta.
function drawDebugOverlay(){
  ctx.save();
  ctx.font = '9px Silkscreen';
  ctx.textAlign = 'left';
  ctx.lineWidth = 1;
  // Para cada jugador activo
  for(const p of getActivePlayers()){
    const sx = p.x - Game.camera.x;
    const sy = p.y - Game.camera.y;
    // Hitbox en rojo
    ctx.strokeStyle = '#ff4444';
    ctx.strokeRect(sx, sy, p.w, p.h);
    // Línea de los pies (baseline del sprite)
    ctx.strokeStyle = '#44ff44';
    ctx.beginPath(); ctx.moveTo(sx-2, sy + p.h); ctx.lineTo(sx + p.w + 2, sy + p.h); ctx.stroke();
    // Vector de velocidad
    ctx.strokeStyle = '#44aaff';
    ctx.beginPath();
    ctx.moveTo(sx + p.w/2, sy + p.h/2);
    ctx.lineTo(sx + p.w/2 + p.vx*3, sy + p.h/2 + p.vy*3);
    ctx.stroke();
    // Texto de estado
    const tag = p.isP2 ? 'P2' : 'P1';
    ctx.fillStyle = '#d8d0bd';
    ctx.fillText(tag+': '+p.state+' vx='+p.vx.toFixed(2)+' vy='+p.vy.toFixed(2)+
                 ' emo='+p.emotion+' grounded='+(p.grounded?1:0)+
                 ' animT='+p.animTime+' runC='+Math.floor(p.runCycle),
                 sx - 8, sy - 6);
  }
  // Boss (si está activo)
  if(Boss && Boss.alive){
    const bx = Boss.x - Game.camera.x;
    const by = Boss.y - Game.camera.y;
    ctx.strokeStyle = '#ff8800';
    ctx.strokeRect(bx, by, Boss.w, Boss.h);
    ctx.fillStyle = '#ffcc66';
    ctx.fillText('BOSS state='+Boss.state+' phase='+Boss.phase+' hp='+Boss.hp+'/'+Boss.maxHp+
                 ' atkT='+Boss.attackTimer,
                 bx, by - 4);
  }
  // FPS y tiempo
  ctx.fillStyle = '#e89a5a';
  ctx.fillText('FPS:'+Game.fps+' time:'+Game.time+' state:'+Game.state+' level:'+Game.levelKey, 4, 12);
  ctx.restore();
}

// Fondo animado del menú principal: estación nocturna del Andén Cero con viaducto, faroles de latón y fragmentos flotantes.
function drawMenuBackground(){
  const t = Game.time;
  const W = CFG.VIEW_W, H = CFG.VIEW_H;
  // Cielo estratificado de obsidiana y pizarra nocturna
  ctx.fillStyle = '#0b1116';
  ctx.fillRect(0, 0, W, Math.floor(H * 0.34));
  ctx.fillStyle = '#111a21';
  ctx.fillRect(0, Math.floor(H * 0.34), W, Math.floor(H * 0.28));
  ctx.fillStyle = '#17232b';
  ctx.fillRect(0, Math.floor(H * 0.62), W, Math.ceil(H * 0.38));

  // Estrellas minerales y destellos de latón
  for(let i=0;i<68;i++){
    const x = (i * 97 + 19) % W;
    const y = (i * 53 + 11) % Math.floor(H * 0.56);
    const tw = Math.sin(t * 0.045 + i * 1.3) * 0.5 + 0.5;
    const goldStar = i % 7 === 0;
    ctx.fillStyle = goldStar
      ? `rgba(223,191,123,${(0.28 + tw * 0.52).toFixed(2)})`
      : `rgba(239,230,210,${(0.18 + tw * 0.42).toFixed(2)})`;
    const s = (i % 9 === 0) ? 2 : 1;
    ctx.fillRect(x, y, s, s);
  }

  // Silueta lejana de colinas y viaducto ferroviario
  ctx.fillStyle = '#121b22';
  for(let i=0;i<6;i++){
    const mx = i * 185 - 40;
    const my = H * 0.56;
    ctx.beginPath();
    ctx.moveTo(mx, my + 95); ctx.lineTo(mx + 92, my); ctx.lineTo(mx + 185, my + 95);
    ctx.closePath(); ctx.fill();
  }
  const vy = Math.floor(H * 0.72);
  ctx.fillStyle = '#0e151a';
  ctx.fillRect(0, vy, W, 8);
  for(let x=18; x<W; x+=76){
    ctx.fillRect(x, vy + 8, 12, H - vy);
    ctx.fillRect(x - 10, vy + 8, 32, 4);
  }

  // Tren lejano atravesando el viaducto con ventanas cálidas
  const trainX = ((t * 0.45) % (W + 300)) - 280;
  ctx.fillStyle = '#1d2931';
  ctx.fillRect(trainX, vy - 16, 204, 14);
  ctx.fillStyle = '#5c696d';
  ctx.fillRect(trainX, vy - 18, 204, 2);
  for(let c=0;c<5;c++){
    ctx.fillStyle = '#dfbf7b';
    ctx.fillRect(trainX + 12 + c * 38, vy - 12, 20, 6);
    ctx.fillStyle = '#c97b59';
    ctx.fillRect(trainX + 14 + c * 38, vy - 11, 6, 4);
  }

  // Andén inferior y durmientes de vía
  ctx.fillStyle = '#090e12';
  ctx.fillRect(0, Math.floor(H * 0.85), W, Math.ceil(H * 0.15));
  ctx.fillStyle = '#202d35';
  for(let x=0;x<W;x+=22) ctx.fillRect(x, Math.floor(H * 0.85), 14, 4);
  ctx.fillStyle = '#36444b';
  ctx.fillRect(0, Math.floor(H * 0.85) - 2, W, 2);

  // Faroles cálidos del andén izquierdo y derecho
  const lamps = [88, W - 92];
  for(let l=0;l<lamps.length;l++){
    const lx = lamps[l];
    const pulse = 0.12 + 0.04 * Math.sin(t * 0.06 + l * 2.1);
    ctx.fillStyle = '#2c3940';
    ctx.fillRect(lx, Math.floor(H * 0.64), 3, Math.floor(H * 0.21));
    ctx.fillRect(lx - 5, Math.floor(H * 0.64), 13, 3);
    ctx.fillStyle = '#dfbf7b';
    ctx.fillRect(lx - 2, Math.floor(H * 0.65), 7, 7);
    ctx.fillStyle = `rgba(223,191,123,${pulse.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(lx + 1, Math.floor(H * 0.68), 38, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fragmentos de memoria flotantes (latón y cobre)
  for(let i=0;i<9;i++){
    const fx = (i * 114 + t * 0.38) % W;
    const fy = H * 0.28 + Math.sin(t * 0.02 + i * 0.9) * 28;
    ctx.fillStyle = i % 2 === 0 ? '#dfbf7b' : '#c97b59';
    ctx.globalAlpha = 0.35 + Math.sin(t * 0.045 + i) * 0.18;
    ctx.beginPath();
    ctx.moveTo(fx, fy - 4); ctx.lineTo(fx + 3.5, fy); ctx.lineTo(fx, fy + 4); ctx.lineTo(fx - 3.5, fy);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  }
}
