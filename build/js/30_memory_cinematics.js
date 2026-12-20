/* ============================================================
   EMO-SHIFT TRAVEL v9.7 — MÓDULO 30: CINEMÁTICAS DE RECUERDOS
   ------------------------------------------------------------
   La escena se reproduce al completar un nivel.
   Cada nivel tiene su recuerdo propio: acontecimiento, persona-
   je (Nara, Sombra del hermano, jefe), frase final.

   Estructura (8-15s):
     1. Revelación visual (2-4s): fundido + aura dorada
     2. El recuerdo (3-6s): sprite + texto corto
     3. Frase final (2-4s): frase emotiva

   Comportamiento:
     - Se activa al completar el nivel; los fragmentos no condicionan
       que el jugador vea la escena narrativa.
     - Se puede volver a ver al repetir el mapa; el registro de recuerdo
       se conserva como dato de colección.
     - Se puede saltar con ESPACIO/ENTER/ESC.
     - Tras terminar, vuelve a showLevelSelect().
     - Detiene al jugador y a la simulación (state='memoryCinematic').

   Catálogo de recuerdos por nivel (MEMORIES_BY_LEVEL abajo).
   ============================================================ */
"use strict";

function memoryEase01(value){const t=Math.max(0,Math.min(1,value));return t*t*(3-2*t);}

// Catálogo centralizado de recuerdos por nivel.
// Cada entrada:
//   title     : título corto del recuerdo (visible en escena)
//   character : 'nara' | 'shadow' | 'eco_menor' | 'guardian' | 'espejo' | 'voz' | 'none'
//   bg        : color de fondo para la escena (hex)
//   text      : texto del recuerdo (frase emotiva, 1-2 frases)
//   emotion   : emoción que tiñe la escena (ira, calma, miedo, alegria, neutral)
//   duration  : duración total en frames (a 60fps; ~600-900 = 10-15s)
const MEMORIES_BY_LEVEL = {
  L1: {
    title: 'ANDÉN CERO',
    character: 'shadow',
    bg: '#0E1018',
    emotion: 'neutral',
    text: 'Los auriculares laten en la sala de espera. La cinta vieja que traje al hospital abre El Andén Cero: un umbral hecho con todo lo que recuerdo y lo que aún no me atrevo a mirar.',
    duration: 700,
  },
  L2: {
    title: 'VÍAS OLVIDADAS',
    character: 'nara',
    bg: '#1F0F0A',
    emotion: 'ira',
    text: 'Después de las citas de mamá siempre corríamos para alcanzar el bus. Tú partías una mandarina y me dabas un gajo extra fingiendo un error de cálculo.',
    duration: 700,
  },
  L3: {
    title: 'ECO MENOR',
    character: 'eco_menor',
    bg: '#14101E',
    emotion: 'miedo',
    text: 'El primer eco repite una frase que practiqué años: "si hubiera dicho algo distinto". Pero entonces era solo una niña; no podía sostenerlo todo.',
    duration: 750,
  },
  L4: {
    title: 'ESTACIÓN MAREA',
    character: 'nara',
    bg: '#0E1820',
    emotion: 'calma',
    text: 'En casa aprendimos a escuchar pasos detrás de una puerta cerrada. Recuerdo también a mamá sentándonos en la cocina para cuidarnos y respirar con nosotros.',
    duration: 700,
  },
  L5: {
    title: 'CAVERNAS REFLECTANTES',
    character: 'nara',
    bg: '#0E1820',
    emotion: 'calma',
    text: 'Más adelante encontramos una vida más segura, pero el cuerpo tardó en soltar la alerta. Aprender a confiar en el silencio toma tiempo.',
    duration: 700,
  },
  L6: {
    title: 'GUARDIÁN DEL SILENCIO',
    character: 'guardian',
    bg: '#0E1820',
    emotion: 'calma',
    text: 'Cuando mamá enfermó, tomaste turnos dobles para que no nos faltara nada. Yo no veía el cansancio; solo veía que tu silla quedaba vacía.',
    duration: 750,
  },
  L7: {
    title: 'VOLTAJE NOCTURNO',
    character: 'nara',
    bg: '#14101E',
    emotion: 'miedo',
    text: 'Los mensajes sin respuesta me dolían y te reclamaba por todo. Nadie nos había enseñado a preguntar "¿cómo estás?" sin que sonara a reproche.',
    duration: 700,
  },
  L8: {
    title: 'PASILLO INVERSO',
    character: 'shadow',
    bg: '#14101E',
    emotion: 'miedo',
    text: 'Aquí todo se mira desde el otro lado: lo que interpreté como abandono era cansancio, y el silencio que creí indiferencia también era vergüenza.',
    duration: 700,
  },
  L9: {
    title: 'ESPEJO ROTO',
    character: 'espejo',
    bg: '#14101E',
    emotion: 'miedo',
    text: 'El espejo repite las versiones que inventé para llenar el silencio. Dos personas pueden recordar distinto sin que una esté mintiendo.',
    duration: 750,
  },
  L10: {
    title: 'BRISA ALTA',
    character: 'nara',
    bg: '#181C12',
    emotion: 'alegria',
    text: 'También hubo tardes tranquilas: mirar el cielo desde la azotea, inventar historias para la gente en la sala de espera y oír reír a mamá.',
    duration: 700,
  },
  L11: {
    title: 'CUMBRE TORMENTOSA',
    character: 'nara',
    bg: '#181C12',
    emotion: 'alegria',
    text: 'Recuerdo cuando me enseñaste a montar bicicleta. Me caí diez veces y tú repetías: "otra vez, despacio". Los recuerdos buenos no borran los malos; conviven con ellos.',
    duration: 750,
  },
  L12: {
    title: 'LA VOZ ORIGINAL',
    character: 'voz',
    bg: '#1F0F0A',
    emotion: 'ira',
    text: 'La Voz Original es el miedo a regresar a una vida imperfecta. Escucharla sin obedecerla devuelve a Nara el derecho de decidir por sí misma su propio camino.',
    duration: 850,
  },
  L13: {
    title: 'ESTACIÓN ESPEJO',
    character: 'nara',
    bg: '#14101E',
    emotion: 'miedo',
    text: 'Cada espejo devuelve una versión parcial: la Nara que calló, la que se enfadó, la que corrió bajo la lluvia. Ninguna es la historia entera por sí sola.',
    duration: 700,
  },
  L14: {
    title: 'VÍA DEL CIELO',
    character: 'nara',
    bg: '#181C12',
    emotion: 'alegria',
    text: 'A lo lejos, entre las nubes, la melodía de la cinta vuelve a sonar nítida. Mientras Tomás recibe atención en el hospital, todavía puedo reunir valor para hablar con él.',
    duration: 700,
  },
  L15: {
    title: 'DEPÓSITO DE AGUA',
    character: 'shadow',
    bg: '#0E1820',
    emotion: 'calma',
    text: 'El agua guarda lo que nos costó decir en voz alta: las lágrimas contenidas, el cansancio de ambos y el miedo a preocupar al otro.',
    duration: 700,
  },
  L16: {
    title: 'JARDÍN DE VUELTA',
    character: 'shadow',
    bg: '#181C12',
    emotion: 'alegria',
    text: 'El patio donde mamá regaba sus plantas y cantaba bajito. Conservar ese recuerdo no niega la enfermedad: recuerda quiénes somos más allá de ella.',
    duration: 700,
  },
  L17: {
    title: 'CÁMARAS DE CONTROL',
    character: 'nara',
    bg: '#1b1117',
    emotion: 'ira',
    text: 'Los horarios en la nevera, los turnos seguidos y las cuentas sobre la mesa. Querías evitarme cargas decidiendo en silencio, pero eso nos dejó solos a los dos.',
    duration: 750,
  },
  L18: {
    title: 'PASILLO DE LO NO DICHO',
    character: 'shadow',
    bg: '#111724',
    emotion: 'miedo',
    text: 'Guardamos "te quiero", "tengo miedo" y "necesito ayuda" como piedras en el bolsillo. Reconocer cuánto dolió la ausencia no borra el cariño.',
    duration: 750,
  },
  L19: {
    title: 'DESCENSO DE LO PENDIENTE',
    character: 'nara',
    bg: '#211517',
    emotion: 'calma',
    text: 'Un paso a la vez. No tuve la culpa de la crisis ni de los silencios de casa; afrontar el pasado no significa cargar sola con todo lo que dolió.',
    duration: 750,
  },
  L20: {
    title: 'SALA DE ESPERA',
    character: 'shadow',
    bg: '#172127',
    emotion: 'calma',
    text: 'El reloj del pasillo se mezcla con el zumbido de una máquina de café. Afuera, espero noticias de Tomás sosteniendo nuestra cinta sin rendirme.',
    duration: 750,
  },
  L21: {
    title: 'LA LLAMADA QUE SÍ LLEGA',
    character: 'nara',
    bg: '#1b1a20',
    emotion: 'miedo',
    text: 'La música de la cinta no puede decidir por mí, pero me recuerda que al otro lado del umbral hay alguien que me quiere viva y libre.',
    duration: 800,
  },
  L22: {
    title: 'ARCHIVO DE LAS VOCES',
    character: 'shadow',
    bg: '#141923',
    emotion: 'calma',
    text: 'Cada mensaje guardado tenía tu cansancio entre líneas. No era silencio vacío: era alguien intentando llegar al final del turno para volver a casa.',
    duration: 750,
  },
  L23: {
    title: 'PATIO ENTRE ESTACIONES',
    character: 'nara',
    bg: '#181c14',
    emotion: 'alegria',
    text: 'Las tardes en el patio antes de que el horario nos partiera el día. Todavía sé dónde dejabas la chaqueta al entrar.',
    duration: 750,
  },
  L24: {
    title: 'ANDÉN DE LA MAÑANA',
    character: 'shadow',
    bg: '#171f24',
    emotion: 'neutral',
    text: 'No hace falta arreglar diez años en una sola frase. Basta con abrir la puerta y decir que sigues aquí.',
    duration: 760,
  },
  S1: {
    title: 'HABITACIÓN 0',
    character: 'shadow',
    bg: '#10121b',
    emotion: 'miedo',
    text: 'La habitación donde guardé la foto doblada, la carta sin enviar y las notas de la mesa. Mirarlas de frente ya no me obliga a quedarme atrapada en ellas.',
    duration: 700,
  },
  S2: {
    title: 'VACÍO ETERNO',
    character: 'nara',
    bg: '#101722',
    emotion: 'calma',
    text: 'Un lugar donde nada exige respuesta inmediata. A veces necesito detenerme un momento para recordar que también hay aire fuera del andén.',
    duration: 750,
  },
  S3: {
    title: 'ANDÉN NEGATIVO',
    character: 'shadow',
    bg: '#17111e',
    emotion: 'miedo',
    text: 'El reflejo más duro del andén, donde pesan las dudas. Aun aquí queda claro cuánto he aprendido a sostenerme sin esconder lo que siento.',
    duration: 700,
  },
  S4: {
    title: 'LA ÚLTIMA CINTA',
    character: 'nara',
    bg: '#1e1210',
    emotion: 'ira',
    text: 'La cara B de la cinta guarda la voz de Tomás de niño: "Cuando tengas miedo, dale play; así sabes que estoy cerca". La música fue siempre nuestro hilo de vuelta.',
    duration: 750,
  },
  S5: {
    title: 'RAÍCES DEL PRISMA',
    character: 'shadow',
    bg: '#172018',
    emotion: 'calma',
    text: 'Las gotas dibujan un mapa en la tubería vieja, tal como decíamos de niños. Seguir ese detalle sencillo me trajo hasta la salida.',
    duration: 750,
  },
  S6: {
    title: 'HOYO NEGRO',
    character: 'nara',
    bg: '#211817',
    emotion: 'ira',
    text: 'El andén más exigente sigue abierto, pero no tengo que demostrar que puedo con todo. Permitirme descansar y salir cuando quiera también es avanzar.',
    duration: 750,
  },
};

// Cada recuerdo tiene una puesta en escena propia. Las formas son píxeles
// sólidos y la animación es determinista para conservar la lectura del arte.
const MEMORY_SCENES = {
  L1:'bus', L2:'home', L3:'echo', L4:'hospital', L5:'cavern', L6:'stone',
  L7:'archive', L8:'corridor', L9:'mirror', L10:'roof', L11:'garden',
  L12:'hospital', L13:'mirror', L14:'sky', L15:'water', L16:'garden',
  L17:'control', L18:'corridor', L19:'descent', L20:'hospital', L21:'phone',
  L22:'archive', L23:'garden', L24:'bus',
  S1:'bedroom', S2:'void', S3:'platform', S4:'tape', S5:'roots', S6:'arena',
};

function drawMemoryEnvironment(ctx2,W,H,data,t,alpha,sceneKey){
  const floorY=H*.77, horizon=H*.62, drift=Math.sin(t*.012)*3;
  ctx2.save();
  ctx2.globalAlpha=alpha;
  ctx2.fillStyle='#08080E';ctx2.fillRect(0,0,W,H);
  ctx2.fillStyle=data.bg;ctx2.fillRect(0,0,W,H);

  // Capas de ciudad y ventanas distantes, con parallax discreto.
  ctx2.globalAlpha=alpha*.48;
  ctx2.fillStyle='#12191d';
  for(let i=0;i<10;i++){
    const bw=46+(i*29)%57,bh=35+(i*17)%64;
    const bx=((i*119+drift*(i%2?1:-1))%(W+bw))-bw;
    const by=horizon-bh;
    ctx2.fillRect(bx,by,bw,bh);
    ctx2.fillStyle=i%3===0?'#92774f':'#38464a';
    for(let wy=by+8;wy<horizon-5;wy+=14) for(let wx=bx+7;wx<bx+bw-5;wx+=13)
      if((Math.floor(wx+wy+i)%4)!==0)ctx2.fillRect(wx,wy,3,4);
    ctx2.fillStyle='#12191d';
  }

  // Motivo ambiental central, cambia por recuerdo y no tapa el plano jugable.
  ctx2.globalAlpha=alpha*.82;
  if(sceneKey==='hospital'){
    ctx2.fillStyle='#34434a';ctx2.fillRect(W*.12,H*.22,W*.76,H*.28);
    for(let i=0;i<4;i++){
      const x=W*(.16+i*.18);ctx2.fillStyle='#19272c';ctx2.fillRect(x,H*.25,W*.14,H*.21);
      ctx2.fillStyle=i%2?'#52605c':'#46585d';ctx2.fillRect(x+4,H*.25+4,W*.14-8,H*.21-8);
      ctx2.fillStyle='#ab9670';ctx2.fillRect(x+W*.07,H*.25+4,2,H*.21-8);
    }
    ctx2.fillStyle='#d2c3a0';ctx2.fillRect(W*.82,H*.27,22,22);
    ctx2.fillStyle='#675641';ctx2.fillRect(W*.83,H*.28+8,2,7);ctx2.fillRect(W*.83,H*.28+14,7,2);
  } else if(sceneKey==='bus'){
    ctx2.fillStyle='#34433b';ctx2.fillRect(W*.10,H*.20,W*.80,H*.34);
    for(let i=0;i<5;i++){
      const x=W*.13+i*W*.15;ctx2.fillStyle='#18272b';ctx2.fillRect(x,H*.24,W*.12,H*.23);
      ctx2.fillStyle='#52605b';ctx2.fillRect(x+3,H*.24+3,W*.12-6,H*.23-6);
      ctx2.fillStyle='#aa9166';ctx2.fillRect(x+W*.055,H*.24+3,2,H*.23-6);
    }
    ctx2.fillStyle='#45413a';ctx2.fillRect(0,H*.57,W,5);
    ctx2.fillStyle='#b29a6a';ctx2.fillRect(0,H*.57,W,2);
  } else if(sceneKey==='water'||sceneKey==='roots'){
    ctx2.fillStyle='#243a3d';ctx2.fillRect(0,H*.53,W,H*.12);
    ctx2.fillStyle='#59746d';ctx2.fillRect(0,H*.53,W,2);
    for(let i=0;i<4;i++){
      const x=(i*173+t*.14)%W,y=H*.56+(i%3)*7;
      ctx2.fillStyle='#84968a';ctx2.fillRect(x,y,22+(i%2)*7,1);
    }
    ctx2.fillStyle='#555346';ctx2.fillRect(W*.72,H*.17,12,H*.37);
    ctx2.fillStyle='#847254';ctx2.fillRect(W*.70,H*.17,17,4);
    const rainPhase=(t%112)/112,dropProgress=Math.min(1,rainPhase/.62);
    const dropY=H*.46+dropProgress*H*.12;
    if(rainPhase<.62){ctx2.fillStyle='#aab5a0';ctx2.fillRect(W*.75,dropY,2,4);}
    else{const ripple=memoryEase01((rainPhase-.62)/.38);ctx2.strokeStyle='#778c80';ctx2.globalAlpha=alpha*(1-ripple)*.62;ctx2.lineWidth=1;ctx2.beginPath();ctx2.ellipse(W*.75,dropY+3,2+ripple*13,1+ripple*4,0,0,Math.PI*2);ctx2.stroke();ctx2.globalAlpha=alpha*.82;}
    if(sceneKey==='roots')for(let i=0;i<6;i++){
      ctx2.strokeStyle=i%2?'#596d4b':'#78664a';ctx2.lineWidth=3;ctx2.beginPath();
      ctx2.moveTo(W*(.12+i*.14),0);ctx2.lineTo(W*(.10+i*.14)+Math.sin(t*.01+i)*8,H*.25+i%2*12);ctx2.stroke();
    }
  } else if(sceneKey==='cavern'||sceneKey==='stone'){
    ctx2.fillStyle='#201c25';ctx2.fillRect(0,H*.20,W,H*.39);
    for(let i=0;i<11;i++){
      const x=i*W/10;ctx2.fillStyle=i%2?'#403742':'#35313b';
      ctx2.fillRect(x,H*.18,8+(i%3)*4,H*.12+(i%4)*9);
      ctx2.fillStyle='#8a7962';ctx2.fillRect(x+3,H*.40+(i%3)*8,2,2);
    }
    if(sceneKey==='cavern'){
      ctx2.fillStyle='#778077';for(let i=0;i<5;i++)ctx2.fillRect(W*.16+i*W*.16,H*.55+(i%2)*8,25,2);
      ctx2.fillStyle='#c1ab77';ctx2.fillRect(W*.48,H*.34,3,18);
    }
  } else if(sceneKey==='archive'||sceneKey==='control'){
    ctx2.fillStyle='#29333a';ctx2.fillRect(W*.08,H*.18,W*.84,H*.38);
    for(let i=0;i<7;i++){
      const x=W*.11+i*W*.115;ctx2.fillStyle='#8c7655';ctx2.fillRect(x,H*.20,3,H*.34);
      ctx2.fillStyle=i%2?'#52665e':'#6e5944';ctx2.fillRect(x+4,H*.26+(i%3)*4,30,8+(i%2)*6);
      ctx2.fillStyle='#c1a77a';ctx2.fillRect(x+6,H*.28+(i%3)*4,11,2);
    }
    if(sceneKey==='control'){
      ctx2.fillStyle='#191f24';ctx2.fillRect(W*.36,H*.25,W*.31,H*.17);
      for(let i=0;i<5;i++){ctx2.fillStyle=['#81714f','#657967','#795b4c'][i%3];ctx2.fillRect(W*.39+i*18,H*.30,7,9);}
    }
  } else if(sceneKey==='mirror'){
    for(let i=0;i<5;i++){
      const x=W*.12+i*W*.16;ctx2.fillStyle='#242a31';ctx2.fillRect(x,H*.20,W*.12,H*.39);
      ctx2.fillStyle=i%2?'#475355':'#3d4d53';ctx2.fillRect(x+4,H*.24,W*.12-8,H*.31);
      ctx2.fillStyle='#ab9871';ctx2.fillRect(x+W*.06,H*.24,2,H*.31);
    }
    const glint=(t%180)/180;ctx2.fillStyle='#d1c19e';ctx2.fillRect(W*(.15+glint*.7),H*.34,4,2);
  } else if(sceneKey==='garden'||sceneKey==='roots'){
    ctx2.fillStyle='#293831';ctx2.fillRect(W*.08,H*.19,W*.84,H*.38);
    for(let i=0;i<11;i++){
      const x=W*.10+i*W*.078, sway=Math.sin(t*.025+i)*5;
      ctx2.fillStyle='#596b4d';ctx2.fillRect(x+sway,H*.23,2,H*.29);
      ctx2.fillStyle=i%2?'#75825a':'#927a53';ctx2.fillRect(x-4+sway,H*.28+(i%3)*10,8,3);
      ctx2.fillStyle='#b38e5d';ctx2.fillRect(x-1+sway,H*.49+(i%2)*7,3,3);
    }
  } else if(sceneKey==='roof'||sceneKey==='sky'){
    ctx2.fillStyle='#26353a';ctx2.fillRect(0,H*.43,W,H*.15);
    for(let i=0;i<8;i++){
      const x=i*W/7;ctx2.fillStyle=i%2?'#34474a':'#3d4140';ctx2.fillRect(x,H*.32+(i%3)*12,32,H*.22);
      ctx2.fillStyle='#a18a61';ctx2.fillRect(x+7,H*.39+(i%3)*12,5,7);ctx2.fillRect(x+18,H*.39+(i%3)*12,5,7);
    }
    ctx2.fillStyle='#7c7058';ctx2.fillRect(W*.1,H*.54,W*.8,3);
  } else if(sceneKey==='phone'||sceneKey==='tape'){
    ctx2.fillStyle='#343337';ctx2.fillRect(W*.18,H*.48,W*.64,7);
    ctx2.fillStyle='#5b4b3c';ctx2.fillRect(W*.21,H*.49,6,H*.15);ctx2.fillRect(W*.77,H*.49,6,H*.15);
    if(sceneKey==='phone'){
      ctx2.fillStyle='#20272a';ctx2.fillRect(W*.48,H*.40,18,31);ctx2.fillStyle='#bba783';ctx2.fillRect(W*.48+3,H*.40+4,12,18);
      if(Math.sin(t*.13)>0) {ctx2.fillStyle='#b88561';ctx2.fillRect(W*.50,H*.37,2,2);}
    } else {
      ctx2.fillStyle='#58483a';ctx2.fillRect(W*.47,H*.40,38,25);ctx2.fillStyle='#171a1c';ctx2.fillRect(W*.47+4,H*.40+4,30,16);
      for(const x of [W*.47+12,W*.47+25]){ctx2.fillStyle='#ad9872';ctx2.fillRect(x,H*.40+8,6,6);ctx2.fillStyle='#25282a';ctx2.fillRect(x+2,H*.40+10,2,2);}
    }
  } else if(sceneKey==='corridor'||sceneKey==='bedroom'){
    for(let i=0;i<4;i++){
      const x=W*.12+i*W*.22;ctx2.fillStyle='#25252b';ctx2.fillRect(x,H*.19,W*.14,H*.39);
      ctx2.fillStyle='#55463b';ctx2.fillRect(x+4,H*.22,W*.14-8,H*.34);
      ctx2.fillStyle='#9b805d';ctx2.fillRect(x+W*.11,H*.40,2,3);
    }
    if(sceneKey==='bedroom'){ctx2.fillStyle='#5a4b43';ctx2.fillRect(W*.69,H*.30,30,26);ctx2.fillStyle='#bd9e77';ctx2.fillRect(W*.71,H*.32,26,15);}
  } else if(sceneKey==='descent'||sceneKey==='void'||sceneKey==='arena'){
    ctx2.fillStyle='#1c1920';ctx2.fillRect(0,H*.25,W,H*.38);
    for(let i=0;i<8;i++){
      const x=i*W/7;ctx2.fillStyle=i%2?'#322a2d':'#28262d';ctx2.fillRect(x,H*.35+(i%3)*13,42,H*.28);
    }
    if(sceneKey==='arena')for(let i=0;i<7;i++){
      ctx2.fillStyle='#5b5147';ctx2.fillRect(W*.14+i*W*.12,H*.54,24,4);
    }
  } else {
    ctx2.fillStyle='#2a3034';ctx2.fillRect(0,H*.30,W,H*.28);
  }

  // Primer plano: suelo y una línea de perspectiva, sin marcos de interfaz.
  ctx2.globalAlpha=alpha;
  ctx2.fillStyle=sceneKey==='water'?'#303c3c':'#343235';ctx2.fillRect(0,floorY,W,H-floorY);
  ctx2.fillStyle='#9b855e';ctx2.fillRect(0,floorY,W,3);
  ctx2.fillStyle='#2b2928';ctx2.fillRect(0,H*.91,W,2);
  for(let i=0;i<9;i++){
    const x=((i*131+t*.55)%(W+24))-12;
    ctx2.fillStyle=i%2?'#64766e':'#9f7f58';ctx2.globalAlpha=alpha*.18;
    ctx2.fillRect(x,horizon+8+(i%4)*10,3,2);
  }
  ctx2.restore();
  return floorY;
}

// Microacciones del recuerdo: cada escena tiene un gesto concreto que se
// entiende incluso sin leer el subtítulo. Se dibujan como utilería pixelada,
// detrás de Nara y Tomás; nunca sustituyen ni alteran sus sprites.
function drawMemoryStoryBeat(c,W,H,floorY,t,key,alpha){
  c.save();c.globalAlpha=alpha;
  if(key==='bus'){
    // El bus llega, espera con Nara y se marcha sin saltos de posición.
    const parkedX=W*.64,arrival=memoryEase01(t/100),departure=memoryEase01((t-205)/95);
    const x=t<100?(W+80)+(parkedX-(W+80))*arrival:t<205?parkedX:parkedX+((W+80)-parkedX)*departure;
    c.fillStyle='#4b5148';c.fillRect(x,H*.34,138,48);c.fillStyle='#a79063';c.fillRect(x,H*.34,138,4);
    for(let i=0;i<3;i++){c.fillStyle='#26363a';c.fillRect(x+12+i*38,H*.39,26,17);c.fillStyle='#9a987c';c.fillRect(x+14+i*38,H*.41,22,2);}
    c.fillStyle='#262b2b';c.fillRect(x+18,H*.48,16,8);c.fillRect(x+103,H*.48,16,8);
    const fruitX=W*.43+memoryEase01(t/230)*W*.12;c.fillStyle='#bd8067';c.fillRect(fruitX,floorY-8,7,7);c.fillStyle='#77835c';c.fillRect(fruitX+4,floorY-10,3,2);
  } else if(key==='hospital'){
    // Una silla vacía, una bolsa de fruta y dos vasos de café se convierten
    // en la composición de espera; una mandarina rueda hasta el otro asiento.
    c.fillStyle='#39464a';c.fillRect(W*.43,floorY-24,72,5);c.fillRect(W*.45,floorY-48,5,25);c.fillRect(W*.50,floorY-45,5,21);
    c.fillStyle='#c9c1aa';c.fillRect(W*.69,floorY-34,29,23);c.fillStyle='#8f7358';c.fillRect(W*.70,floorY-27,17,2);c.fillRect(W*.70,floorY-21,12,2);
    const ox=W*(.37+.16*memoryEase01(t/210));c.fillStyle='#c98263';c.fillRect(ox,floorY-12,7,7);c.fillStyle='#74835a';c.fillRect(ox+4,floorY-14,3,2);
    c.fillStyle='#6f5548';c.fillRect(W*.57,floorY-12,5,9);c.fillStyle='#d0b995';c.fillRect(W*.565,floorY-15,7,3);
  } else if(key==='phone'){
    const ring=Math.sin(t*.24)>0.15;
    c.fillStyle='#242b2d';c.fillRect(W*.53,floorY-49,20,34);c.fillStyle=ring?'#b99d6b':'#62736e';c.fillRect(W*.53+4,floorY-44,12,18);
    c.fillStyle='#d4c39d';c.fillRect(W*.53+7,floorY-39,6,2);c.fillRect(W*.53+6,floorY-34,8,2);
    if(ring){c.strokeStyle='#b99d6b';c.lineWidth=1;c.beginPath();c.arc(W*.54,floorY-33,17+Math.sin(t*.24)*3,-1.1,1.1);c.stroke();}
    c.fillStyle='#8b6d54';c.fillRect(W*.57,floorY-11,31,3);c.fillRect(W*.585,floorY-8,2,8);c.fillRect(W*.615,floorY-8,2,8);
  } else if(key==='tape'){
    const spin=t*.055;c.fillStyle='#57493b';c.fillRect(W*.47,floorY-52,68,40);c.fillStyle='#1e2325';c.fillRect(W*.47+5,floorY-47,58,30);
    for(const q of [W*.47+22,W*.47+48]){c.save();c.translate(q,floorY-32);c.rotate(spin);c.strokeStyle='#c0a578';c.lineWidth=2;c.beginPath();c.arc(0,0,7,0,Math.PI*2);c.stroke();c.fillStyle='#c0a578';c.fillRect(-1,-6,2,12);c.fillRect(-6,-1,12,2);c.restore();}
    c.fillStyle=t>105?'#bd8067':'#a48d65';c.fillRect(W*.495,floorY-18,9,4);
  } else if(key==='home'||key==='bedroom'){
    // La luz no muestra una agresión: una puerta se cierra y los hermanos
    // se acercan a la pequeña luz que queda encendida en la cocina.
    const doorSlide=memoryEase01((t-20)/150)*12;
    c.fillStyle='#211d1b';c.fillRect(W*.68,H*.23,48,H*.43);c.fillStyle='#624d40';c.fillRect(W*.70+doorSlide,H*.25,43,H*.39);
    c.fillStyle='#bd9c6d';c.fillRect(W*.72+doorSlide,H*.29,2,H*.28);c.fillRect(W*.72,H*.29,22,2);
    c.fillStyle='#d1b77a';c.globalAlpha=alpha*(.35+.12*Math.sin(t*.08));c.fillRect(W*.34,H*.54,34,3);c.fillRect(W*.36,H*.52,3,8);
    c.globalAlpha=alpha;c.fillStyle='#bd8067';c.fillRect(W*.44,floorY-13,8,6);
  } else if(key==='mirror'){
    // Una grieta corta el reflejo; los fragmentos se alinean un instante,
    // sin crear una segunda Nara ni una copia de su sprite.
    const open=Math.min(1,t/180);c.fillStyle='#bac0b5';c.globalAlpha=alpha*(.24+.36*open);c.fillRect(W*.68,H*.23,2,H*.35);
    c.fillStyle='#596c70';c.fillRect(W*.72,H*.32,28,2);c.fillRect(W*.69,H*.46,34,2);
    c.fillStyle='#c1a77a';c.globalAlpha=alpha*(.3+.3*Math.sin(t*.06));c.fillRect(W*.70,H*.38,3,3);
  } else if(key==='water'||key==='roots'){
    // El goteo y su onda ya están animados en el fondo; aquí solo queda
    // el banco para que el plano conserve un punto humano de escala.
    c.fillStyle='#9b805d';c.fillRect(W*.21,floorY-8,31,3);c.fillRect(W*.24,floorY-19,2,11);
  } else if(key==='garden'){
    const sway=Math.sin(t*.045)*5;c.fillStyle='#65734f';c.fillRect(W*.69+sway,floorY-48,2,34);c.fillRect(W*.69+sway-10,floorY-48,12,2);
    c.fillStyle='#ba8a69';c.fillRect(W*.69+sway-3,floorY-56,8,8);c.fillStyle='#d2b989';c.fillRect(W*.69+sway,floorY-59,2,4);
    c.fillStyle='#c2a66a';c.fillRect(W*.57,floorY-12,12,3);
  } else if(key==='control'||key==='archive'){
    const pageTurn=memoryEase01((t-230)/52),paperShade=Math.round(197-18*pageTurn);c.fillStyle=`rgb(${paperShade},185,158)`;c.fillRect(W*.62,floorY-43,40,29);c.fillStyle='#79674f';c.fillRect(W*.62+5,floorY-36,23,2);c.fillRect(W*.62+5,floorY-29,18,2);c.fillRect(W*.62+5,floorY-22,27,2);
    c.fillStyle=pageTurn>.55?'#8d7559':'#768b7a';c.fillRect(W*.62+32,floorY-43,8,29);c.fillStyle='#2b3030';c.fillRect(W*.64,floorY-9,2,9);c.fillRect(W*.68,floorY-9,2,9);
  } else if(key==='descent'){
    for(let i=0;i<5;i++){const x=W*.18+i*W*.13;c.fillStyle='#4d4541';c.fillRect(x,floorY-11-i*9,W*.14,4);c.fillStyle='#9c835e';c.fillRect(x,floorY-7-i*9,W*.14,1);}
    const ticketY=H*.23+Math.min(1,t/100)*H*.22;c.fillStyle='#d2c3a0';c.fillRect(W*.71,ticketY,13,9);c.fillStyle='#826a53';c.fillRect(W*.73,ticketY+3,8,1);
  } else if(key==='roof'||key==='sky'){
    const fx=W*.46+Math.sin(t*.04)*W*.16;c.fillStyle='#bba77f';c.fillRect(fx,H*.35,18,12);c.fillStyle='#3a3732';c.fillRect(fx+3,H*.38,12,6);
    for(let i=0;i<4;i++){const x=(i*61+t*.7)%W;c.fillStyle='#c8b68a';c.fillRect(x,H*.27+i%2*8,8,1);}
  }
  c.restore();
}

// Estado interno de la cinemática
let _memoryCineActive = false;
let _memoryCineFrame = 0;
let _memoryCineData = null;
let _memoryCineLevelKey = null;
let _memoryCineCallback = null;
let _memoryCineAwardsMemory = false;

// Devuelve true si la cinemática de recuerdo está activa.
function isMemoryCinematicActive(){ return _memoryCineActive; }

// Lanza la cinemática de recuerdo para el nivel actual.
// Se llama desde completeLevel() para presentar el cierre narrativo.
// callback se llama al terminar (típicamente muestra showLevelSelect).
function showMemoryCinematic(levelKey, callback, awardsMemory){
  const data = MEMORIES_BY_LEVEL[levelKey];
  if(!data){
    // Nivel sin recuerdo definido (p.ej. secretos) — saltar
    if(callback) callback();
    return;
  }
  _memoryCineActive = true;
  _memoryCineFrame = 0;
  _memoryCineData = data;
  _memoryCineLevelKey = levelKey;
  _memoryCineCallback = callback;
  _memoryCineAwardsMemory = !!awardsMemory;
  // Guardado transaccional inmediato: cerrar la pestaña a mitad de escena nunca borra un recuerdo recuperado.
  if(_memoryCineAwardsMemory){
    if(!Game.unlockedMemories) Game.unlockedMemories = {};
    if(!Game.unlockedMemories[levelKey]){
      Game.unlockedMemories[levelKey] = true;
      if(typeof saveGame === 'function') saveGame();
    }
  }
  // Evita que el aviso de nivel completado quede encima de la escena.
  if(typeof clearToasts === 'function') clearToasts();
  // Cambiar estado del juego: pausa el mundo durante la escena
  Game._prevState = Game.state;
  Game.state = 'memoryCinematic';
  // Mostrar overlay de memoria
  const overlay = document.getElementById('memoryCinematic');
  if(overlay) overlay.classList.add('show');
  // v9.7b: ocultar HUD durante la cinemática para que no distraiga
  const hud = document.getElementById('hud');
  if(hud) hud.style.display = 'none';
  const ctrlHint = document.getElementById('ctrlHint');
  if(ctrlHint) ctrlHint.style.display = 'none';
  // Reproducir música suave de recuerdo
  Audio.sfx('memoryThread');
  Audio.sfx('rebuild');
  // v13.15 — Red de seguridad: si duration es inválido o muy largo,
  // forzar fin a los 12s para no colgar al jugador.
  if(!data.duration || data.duration <= 0){
    console.warn('[v13.15] Cinemática sin duration válida, forzando fin inmediato.');
    setTimeout(() => { if(_memoryCineActive) finishMemoryCinematic(); }, 1500);
  } else if(data.duration > 60 * 30){  // más de 30s @ 60fps = 1800 frames
    // Demasiado largo; tope razonable
    setTimeout(() => { if(_memoryCineActive) finishMemoryCinematic(); }, 12000);
  }
}

// Avanza la cinemática de recuerdo un frame. Llamado desde fixedUpdate.
function updateMemoryCinematic(){
  if(!_memoryCineActive) return;
  if(typeof CinematicDirector !== 'undefined' && CinematicDirector.isPausedByFocus()) return;
  _memoryCineFrame++;
  // Repintar la escena (el render() de 14_render.js lo dibuja en
  // state 'memoryCinematic')
  if(_memoryCineFrame >= _memoryCineData.duration){
    finishMemoryCinematic();
  }
}

// Termina la cinemática, registra el recuerdo y llama al callback.
function finishMemoryCinematic(){
  if(!_memoryCineActive) return;
  _memoryCineActive = false;
  // Solo se registra como coleccionable si se recuperaron todos los
  // fragmentos; la escena narrativa aparece igualmente al cerrar el nivel.
  if(_memoryCineAwardsMemory){
    if(!Game.unlockedMemories) Game.unlockedMemories = {};
    Game.unlockedMemories[_memoryCineLevelKey] = true;
    saveGame();
  }
  // Ocultar overlay
  const overlay = document.getElementById('memoryCinematic');
  if(overlay) overlay.classList.remove('show');
  // Llamar al callback (típicamente showLevelSelect)
  if(_memoryCineCallback) _memoryCineCallback();
  _memoryCineData = null;
  _memoryCineLevelKey = null;
  _memoryCineCallback = null;
  _memoryCineAwardsMemory = false;
}

// Salta la cinemática inmediatamente (ESC).
function skipMemoryCinematic(){
  if(!_memoryCineActive) return;
  finishMemoryCinematic();
}

// Avanza inteligentemente: si el texto aún se escribe, lo completa; si ya terminó, cierra.
function advanceMemoryCinematic(){
  if(!_memoryCineActive || !_memoryCineData) return;
  const fullLen = _memoryCineData.text.length;
  const textStart = 95;
  const revealed = Math.max(0, Math.floor((_memoryCineFrame - textStart) * 1.15));
  if(_memoryCineFrame < textStart || revealed < fullLen){
    _memoryCineFrame = Math.min(_memoryCineData.duration - 60, textStart + Math.ceil(fullLen / 1.15) + 4);
    Audio.sfx('menu');
    return;
  }
  finishMemoryCinematic();
}

// Dibuja la cinemática de recuerdo. Llamado desde render() cuando
// Game.state === 'memoryCinematic'.
function drawMemoryCinematic(){
  if(!_memoryCineActive || !_memoryCineData) return;
  const ctx2 = ctx;  // canvas global
  const W = CFG.VIEW_W, H = CFG.VIEW_H;
  const data = _memoryCineData;
  const t = _memoryCineFrame;
  const dur = data.duration;

  // Fondo: color del recuerdo, fundido desde negro al inicio
  const fadeIn = Math.min(1, t / 60);  // 1s de fundido de entrada
  const fadeOut = t > dur - 45 ? Math.max(0, (dur - t) / 45) : 1;
  const alpha = Math.min(fadeIn, fadeOut);

  const sceneKey=MEMORY_SCENES[_memoryCineLevelKey]||'platform';
  const floorY=drawMemoryEnvironment(ctx2,W,H,data,t,alpha,sceneKey);

  const info = EMOTION_INFO[data.emotion] || EMOTION_INFO.neutral;

  // Unas pocas motas quietas dan profundidad sin competir con el gesto.
  for(let i = 0; i < 7; i++){
    const seed = i * 137 + t * 0.4;
    const px = (Math.sin(seed * 0.13) * 0.5 + 0.5) * W;
    const py = ((i * 47 + t * 0.8) % H);
    const a = (Math.sin(seed * 0.07) * 0.5 + 0.5) * 0.14 * alpha;
    ctx2.fillStyle = 'rgba(177, 154, 112, ' + a.toFixed(2) + ')';
    ctx2.fillRect(px, py, 1, 1);
  }

  // Según el recuerdo puede aparecer Nara sola, junto a Tomás o frente a un
  // jefe; las poses cambian de esperar a escuchar sin duplicar a Nara.
  const beat=t/dur;
  const naraBase=W*(sceneKey==='hospital' ? .39 : ((sceneKey==='phone'||sceneKey==='tape') ? .43 : .38));
  const naraX=naraBase;
  const brotherX=W*((sceneKey==='home'||sceneKey==='bedroom') ? .53 : sceneKey==='bus'?.57:.55);
  const listening=beat<.18?'lookup':(beat>.34&&beat<.62?'interact':'idle');
  // drawNara recibe la esquina del hitbox conceptual: alinea sus pies con
  // el suelo del andén sin alterar el modelo ni la animación del jugador.
  drawMemoryStoryBeat(ctx2,W,H,floorY,t,sceneKey,alpha);
  const naraMemFn = (typeof drawNaraCinematic === 'function') ? drawNaraCinematic : drawNara;
  const memEm = (data.emotion && data.emotion !== 'neutral') ? data.emotion : 'calma';
  naraMemFn(ctx2,naraX,floorY-26*1.9,listening,t,memEm,1,alpha,1.9,Game.accessory,null);
  const sharedMoment = ['L4','L20','L2','L15','L17','L18','L21'].includes(_memoryCineLevelKey);
  if(data.character==='shadow' || sharedMoment){
    const tomasPose = beat < .20 ? 'point' : (beat > .32 && beat < .68 ? 'talk' : (beat > .78 ? 'listen' : 'idle'));
    if(typeof NPCRework !== 'undefined'){
      ctx2.save();
      ctx2.globalAlpha = alpha;
      NPCRework.drawNPC(ctx2, 'tomas', brotherX, floorY, -1, t, data.emotion, 1.9, tomasPose);
      ctx2.restore();
    } else if(typeof drawShadowBrother === 'function'){
      const brotherAnim=beat<.16?'appear':(beat>.48&&beat<.72?'walk':'idle');
      drawShadowBrother(ctx2,brotherX-12,floorY-45,brotherAnim,t,1,alpha,1.5,null);
    }
  } else if(data.character==='nara' || data.character==='none'){
    // El recuerdo muestra solo a Nara; no se añade otro personaje por defecto.
  } else {
    // En los recuerdos de jefe se reutiliza su sprite real v2 128x128
    const level = LEVELS[_memoryCineLevelKey];
    const bossType = level && level.bossType;
    if(bossType && typeof BOSS_PX_SPRITES !== 'undefined'){
      const frame = Math.floor(t / 14) % (bossType === 'espejo' ? 5 : 3);
      const sprite = BOSS_PX_SPRITES.get(bossType, 'west', frame, data.emotion, t%180<120?'idle':'prepare');
      if(sprite){
        ctx2.save();
        ctx2.imageSmoothingEnabled = false;
        ctx2.globalAlpha = alpha * 0.95;
        const dh = 144, dw = Math.round(dh * (sprite.width / Math.max(1, sprite.height)));
        ctx2.drawImage(sprite, Math.round(W*.68 - dw/2), Math.round(floorY - dh), dw, dh);
        ctx2.restore();
      }
    }
  }

  // Fase de ensamblaje de fragmentos (0..78): piezas luminosas convergen en un sello de casete
  if(t < 78){
    const fk = memoryEase01(t / 68);
    const fcx = W / 2, fcy = 128;
    const fCols = ['#e6c268', '#7ec4cf', '#c5a8f0', '#f4e8d0'];
    ctx2.save();
    for(let i = 0; i < 6; i++){
      const a = (i / 6) * Math.PI * 2 + (1 - fk) * 2.2;
      const dist = (1 - fk) * 84;
      ctx2.globalAlpha = Math.sin(Math.min(1, t / 78) * Math.PI) * 0.9;
      ctx2.fillStyle = fCols[i % fCols.length];
      ctx2.fillRect(Math.round(fcx + Math.cos(a) * dist - 4), Math.round(fcy + Math.sin(a) * dist * 0.55 - 3), 8, 6);
    }
    ctx2.restore();
  }

  // Título del recuerdo (arriba)
  ctx2.fillStyle = 'rgba(201, 169, 97, ' + (alpha * 0.92) + ')';
  ctx2.font = '14px Silkscreen';
  ctx2.textAlign = 'center';
  ctx2.textBaseline = 'top';
  ctx2.fillText('· ' + data.title + ' ·', W/2, 48);
  ctx2.font = '9px Silkscreen';
  ctx2.fillStyle = 'rgba(232,221,196,' + (alpha * 0.65) + ')';
  ctx2.fillText(_memoryCineAwardsMemory ? 'RECUERDO RECONSTRUIDO' : 'ECO DE LA ESTACIÓN', W/2, 68);

  // Texto del recuerdo con máquina de escribir respetando velocidad de texto + retrato 96x96
  const textStart = 88;
  const textAlpha = t > textStart ? Math.min(1, (t - textStart) / 30) * alpha : 0;
  const spd = (Game.settings && Game.settings.textSpeed) || 'normal';
  const memCpf = spd === 'slow' ? 0.72 : (spd === 'fast' ? 2.2 : 1.2);
  if(textAlpha > 0){
    const revealed = Math.min(data.text.length, Math.max(1, Math.floor((t - textStart) * memCpf)));
    const shown = data.text.slice(0, revealed);
    ctx2.globalAlpha = textAlpha;
    ctx2.fillStyle = '#E8DDC4';
    ctx2.font = '12px Silkscreen';
    ctx2.textAlign = 'left';
    ctx2.textBaseline = 'middle';
    const maxTextW=Math.min(W*.62,600), words=shown.split(/\s+/), lines=[];
    let cur='';
    for(const word of words){
      const candidate=cur?cur+' '+word:word;
      if(cur && ctx2.measureText(candidate).width>maxTextW){lines.push(cur);cur=word;}
      else cur=candidate;
    }
    if(cur) lines.push(cur);
    const fullWords=data.text.split(/\s+/), fullLines=[];
    let fc='';
    for(const w of fullWords){
      const cand=fc?fc+' '+w:w;
      if(fc && ctx2.measureText(cand).width>maxTextW){fullLines.push(fc);fc=w;}
      else fc=cand;
    }
    if(fc) fullLines.push(fc);
    const lineH=18, contentW=Math.max(320, ...fullLines.map(line=>ctx2.measureText(line).width));
    const portSize = 62;
    const panelW=Math.min(W*.84, contentW + portSize + 52), panelH=Math.max(portSize + 16, fullLines.length*lineH + 22);
    const panelX=Math.round((W-panelW)/2), panelY=Math.round(H*.85-panelH/2);
    const startY=panelY+panelH/2-(fullLines.length-1)*lineH/2;
    ctx2.globalAlpha=textAlpha*.92;
    ctx2.fillStyle='#10171b';ctx2.fillRect(panelX,panelY,panelW,panelH);
    ctx2.strokeStyle='#4b545a';ctx2.lineWidth=1;ctx2.strokeRect(panelX,panelY,panelW,panelH);
    ctx2.fillStyle=info.glow||'#c98263';ctx2.fillRect(panelX,panelY,26,2);
    // Retrato unificado del protagonista del recuerdo
    if(typeof UnifiedPortraits !== 'undefined'){
      const pSpeaker = data.character === 'shadow' ? 'PROYECCIÓN DE TOMÁS'
        : (data.character === 'eco_menor' ? 'ECO MENOR'
        : (data.character === 'guardian' ? 'GUARDIÁN'
        : (data.character === 'espejo' ? 'ESPEJO ROTO'
        : (data.character === 'voz' ? 'LA VOZ' : 'NARA'))));
      const pk = UnifiedPortraits.resolveKey(pSpeaker, data.text);
      const pImg = pk ? UnifiedPortraits.getImage(pk) : null;
      if(pImg){
        ctx2.imageSmoothingEnabled = false;
        ctx2.globalAlpha = textAlpha;
        ctx2.drawImage(pImg, panelX + 10, Math.round(panelY + (panelH - portSize)/2), portSize, portSize);
      }
    }
    ctx2.globalAlpha = textAlpha;
    const textX = panelX + portSize + 24;
    for(let i = 0; i < lines.length; i++){
      ctx2.fillText(lines[i], textX, startY + i * lineH + (1-textAlpha)*4);
    }
    ctx2.globalAlpha = 1;
  }

  // Barra de progreso inferior y guía de teclas dinámica
  const barW = 160, barX = 18, barY = H - 18;
  ctx2.globalAlpha = alpha * 0.85;
  ctx2.fillStyle = '#222e31';
  ctx2.fillRect(barX, barY, barW, 4);
  ctx2.fillStyle = info.glow || '#b89e61';
  ctx2.fillRect(barX, barY, barW * Math.min(1, t / Math.max(1, dur)), 4);

  ctx2.globalAlpha = alpha * 0.65;
  ctx2.fillStyle = '#b4aba0';
  ctx2.font = '9px Silkscreen';
  ctx2.textAlign = 'right';
  ctx2.textBaseline = 'bottom';
  const advKey = (typeof CinematicDirector !== 'undefined') ? CinematicDirector.getAdvancePrompt() : 'ESPACIO';
  ctx2.fillText('[' + advKey + '] AVANZAR · [ESC] SALTAR', W - 18, H - 10);
  ctx2.globalAlpha = 1;
}
