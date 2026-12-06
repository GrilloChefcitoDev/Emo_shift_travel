/*
 * v12.9 — Sprite sheets recortados de los GIF originales del proyecto.
 * Cada estado carga sus PNG en orden; las poses de ataque/daño/entrada/caída
 * se reproducen una vez y quedan en el último cuadro mientras dura el estado.
 */
"use strict";

const BOSS_ANIMATIONS = {
  definitions: {
    menor: {
      idle: { path:'eco-menor/idle', count:9, loop:true, ms:145 },
      intro: { path:'eco-menor/idle', count:9, loop:true, ms:145 },
      recover: { path:'eco-menor/idle', count:9, loop:true, ms:145 },
      attack: { path:'eco-menor/attack', count:7, loop:false, ms:125 },
      hurt: { path:'eco-menor/hurt', count:9, loop:false, ms:100 },
      defeat: { path:'eco-menor/defeat', count:9, loop:false, ms:145 },
    },
    guardian: {
      idle: { path:'guardian/idle', count:7, loop:true, ms:155 },
      intro: { path:'guardian/idle', count:7, loop:true, ms:155 },
      recover: { path:'guardian/idle', count:7, loop:true, ms:155 },
      attack: { path:'guardian/attack', count:7, loop:false, ms:125 },
      charge: { path:'guardian/charge', count:9, loop:false, ms:110 },
      prepare: { path:'guardian/prepare', count:9, loop:false, ms:135 },
    },
    final: {
      idle: { path:'la-voz-original/idle', count:13, loop:true, ms:145 },
      recover: { path:'la-voz-original/idle', count:13, loop:true, ms:145 },
      intro: { path:'la-voz-original/intro', count:9, loop:false, ms:130 },
      prepare: { path:'la-voz-original/prepare', count:7, loop:false, ms:130 },
      attack: { path:'la-voz-original/attack', count:9, loop:false, ms:120 },
    },
  },
  // Las rotaciones del jefe final viven en `final/rotations`; sus clips
  // animados de acción sí están organizados en `la-voz-original/`.
  rotations:{menor:'eco-menor',guardian:'guardian',final:'final'},
  directions:['south','south-east','east','north-east','north','north-west','west','south-west'],
  images:{}, rotationImages:{}, canvases:{}, clocks:{}, activeStates:{}, hurtUntil:{}, pending:0,
  preload(){
    for(const [boss,folder] of Object.entries(this.rotations)){
      for(const direction of this.directions){
        const image=new Image();this.rotationImages[`${boss}|${direction}`]=image;this.pending++;
        image.onload=image.onerror=()=>{this.pending=Math.max(0,this.pending-1);};
        image.src=`assets/bosses/${folder}/rotations/${direction}.png`;
      }
    }
    for(const [boss, states] of Object.entries(this.definitions)){
      for(const [state, def] of Object.entries(states)){
        const frames=[];
        this.images[`${boss}|${state}`]=frames;
        for(let i=0;i<def.count;i++){
          const image=new Image();
          frames.push(image); this.pending++;
          image.onload=image.onerror=()=>{this.pending=Math.max(0,this.pending-1);};
          image.src=`assets/bosses/${def.path}/frame_${String(i).padStart(2,'0')}.png`;
        }
      }
    }
  },
  frame(boss, state, direction='east'){
    let def=this.definitions[boss]?.[state];
    let frames=this.images[`${boss}|${state}`];
    // No todos los paquetes de arte incluyen hurt/defeat. Reutilizar el clip
    // de ataque mantiene movimiento y lectura de impacto en vez de congelar
    // al jefe en un idle estático.
    if((state==='hurt'||state==='defeat') && (!def || !frames?.length)){
      state='attack';
      def=this.definitions[boss]?.attack;
      frames=this.images[`${boss}|attack`];
    }
    if(!def || !frames?.length){ state='idle'; def=this.definitions[boss]?.idle; frames=this.images[`${boss}|idle`]; }
    if(!def || !frames?.length) return null;
    if(state==='idle'){
      const rotation=this.rotationImages[`${boss}|${direction}`];
      if(rotation?.complete&&rotation.naturalWidth){
        const key=`${boss}|rotation|${direction}`;
        if(this.canvases[key]) return this.canvases[key];
        const cv=document.createElement('canvas');cv.width=rotation.naturalWidth;cv.height=rotation.naturalHeight;
        const c=cv.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(rotation,0,0);this.canvases[key]=cv;return cv;
      }
    }
    const now=performance.now();
    const key=`${boss}|${state}`;
    if(this.activeStates[boss]!==state){
      this.activeStates[boss]=state;
      this.clocks[key]={state,started:now};
      for(const cached of Object.keys(this.canvases)) if(cached.startsWith(`${boss}|${state}|`)) delete this.canvases[cached];
    }
    let clock=this.clocks[key];
    if(!clock){clock=this.clocks[key]={state,started:now};}
    const ready=frames.filter(image=>image.complete&&image.naturalWidth>0);
    if(!ready.length) return null;
    let index=Math.floor((now-clock.started)/def.ms);
    if(def.loop) index%=def.count;
    else index=Math.min(def.count-1,index);
    const image=frames[index];
    if(!image?.complete||!image.naturalWidth) return null;
    const cacheKey=`${boss}|${state}|${index}|${direction}`;
    if(this.canvases[cacheKey]) return this.canvases[cacheKey];
    const cv=document.createElement('canvas'); cv.width=image.naturalWidth; cv.height=image.naturalHeight;
    const c=cv.getContext('2d'); c.imageSmoothingEnabled=false;
    if(direction==='west'){c.translate(cv.width,0);c.scale(-1,1);}
    c.drawImage(image,0,0); this.canvases[cacheKey]=cv; return cv;
  },
};
BOSS_ANIMATIONS.preload();

// Conservar el dibujo procedural como fallback y para Espejo Roto, cuyo GIF
// no está en la carpeta recibida.
const _bossSpriteFallbackGet=BOSS_PX_SPRITES.get.bind(BOSS_PX_SPRITES);
BOSS_PX_SPRITES.get=function(type, dir, fi, emotion, state='idle'){
  const sprite=BOSS_ANIMATIONS.frame(type, state, dir);
  return sprite || _bossSpriteFallbackGet(type,dir,fi,emotion);
};

function bossVisualMotion(type){
  const now=performance.now();
  if(Boss.hitFlash>0)
    BOSS_ANIMATIONS.hurtUntil[type]=now+950;
  if((BOSS_ANIMATIONS.hurtUntil[type]||0)>now) return 'hurt';
  if(type==='guardian'){
    if(Boss.state==='slam_tell'||Boss.state==='charge_tell') return 'prepare';
    if(Boss.state==='charge') return 'charge';
    if(Boss.state==='slam') return 'attack';
  } else if(type==='menor' || type==='final'){
    if(Boss.state==='slam_tell'||Boss.state==='charge_tell'||Boss.state==='resonance_tell') return 'prepare';
    if(Boss.state==='charge'||Boss.state==='slam'||Boss.state==='tp') return 'attack';
    if(Boss.projectiles?.length) return 'attack';
  }
  if(Boss.state==='recover'&&BOSS_ANIMATIONS.definitions[type]?.recover) return 'recover';
  return Boss.state==='defeat' ? 'defeat' : 'idle';
}
