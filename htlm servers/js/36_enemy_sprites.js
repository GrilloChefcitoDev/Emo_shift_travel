/* ============================================================
   EMO-SHIFT TRAVEL v13.27+ — MÓDULO 36: SPRITES LATERALES DE ENEMIGOS
   ------------------------------------------------------------
   Cada enemigo normal se redibuja como pixel-art procedural lateral (E/W),
   adaptado al tono melancólico y aventurero del juego.

   v12.4 — La antigua silueta humanoide del Vigía se reemplazó por Farolín,
   una criatura original, baja y terrestre inspirada en los faroles del andén.

   v13.27 — Se añade IDENTIDAD NARRATIVA a cada especie: origen en la memoria,
   resonancia emocional con las 4 emociones de Nara, y comportamiento único.
   Estos datos alimentan la enciclopedia del juego, diálogos reactivos y
   pistas ambientales (fragmentos de memoria cercanos a cada tipo).

   Integración: `tryDraw()` es el primer intento en drawEnemyCreature
   (14_render.js). Si devuelve false, cae al PNG/RLE existente.
   ============================================================ */
"use strict";

// ============================================================
// METADATOS NARRATIVOS DE ESPECIES — v13.27
// Cada enemigo nace de un recuerdo fragmentado. Su forma, comportamiento
// y debilidad reflejan la emoción que predominaba en ese momento.
// ============================================================
const ENEMY_LORE = {
  brasita: {
    speciesName: 'Brasita',
    displayName: 'BRASITA — Ceniza Viva',
    originMemory: 'La chimenea de la casa de la abuela. Noche de invierno, el crepitar era la única voz.',
    emotionalResonance: 'IRA', // Emoción dominante que los sostiene
    emotionalCounter: 'CALMA', // Emoción que los calma/dispersa
    backstory: 'Son rescoldos que nunca se apagaron. Cada brasita fue una pregunta que no se atrevió a hacerse en voz alta: "¿Y si me quemo por querer?" Su cresta de ceniza late al ritmo de la ira contenida — no la que explota, la que se calla y pudre por dentro.',
    behaviorQuirk: 'Patrullan en líneas rectas, obstinadas. Si el jugador usa IRA cerca, se inflaman y cargan más rápido. Si usa CALMA, su luz parpadea y ralentizan, como si recordaran cómo se siente el frío sin miedo.',
    memoryFragmentHint: 'Cerca de brasitas suele haber fragmentos de "Noches de tarea" o "La vez que no supe pedir perdón".',
    visualTell: 'Su cresta brilla más intenso cuando Nara canaliza IRA. Bajo CALMA, humean azul.',
    encounterTip: 'No los enfrentes de frente con IRA. Úsala para atraerlos, luego cambia a CALMA y pásales por encima.',
  },
  gotita: {
    speciesName: 'Gotita',
    displayName: 'GOTITA — Lágrima Errante',
    originMemory: 'El charco en la azotea donde Tomás decía que había un océano. Nara mojó los pies y no se secaron en horas.',
    emotionalResonance: 'CALMA',
    emotionalCounter: 'ALEGRÍA',
    backstory: 'Cada gotita es un "te quiero" que se tragó la garganta. Fluyen por tuberías rotas, goteras olvidadas, vasos dejados a medio beber. No caen — se arrastran, buscando el hueco por donde se escapó la palabra. Su forma asimétrica es el rastro de contenerse.',
    behaviorQuirk: 'Se mueven en oleadas impredecibles, rebotando en paredes como pensamientos que vuelven. ALEGRÍA las evapora momentáneamente (se vuelven intangibles). CALMA las hace coalescer en charcos más grandes y lentos — más fáciles de esquivar, pero cubren más suelo.',
    memoryFragmentHint: 'Donde hay gotitas, busca fragmentos de "La promesa del charco" o "Cartas sin enviar".',
    visualTell: 'Reflejan el color de la emoción activa de Nara. Con ALEGRÍA, brillan dorado; con CALMA, se vuelven opacas y pesadas.',
    encounterTip: 'Cambia a ALEGRÍA para atravesarlas sin daño. O usa CALMA para agruparlas y saltar sobre el charco resultante.',
  },
  voltio: {
    speciesName: 'Voltio',
    displayName: 'VOLTIO — Polilla de Señal',
    originMemory: 'La lámpara del andén que parpadeaba cada vez que pasaba un tren. Tomás: "Es código morse. Dice: vuelve".',
    emotionalResonance: 'MIEDO',
    emotionalCounter: 'IRA',
    backstory: 'Nacen del zumbido de los cables, de la electricidad estática al tocar un pomo en invierno, de la señal de radio que nunca sintonizó bien. Sus alas de cobre vibran con la frecuencia del "¿y si...?". No atacan — revelan. Su presencia significa: "Aquí hay algo que no querías ver".',
    behaviorQuirk: 'Vuelan en espiras erráticas, atraídos por la carga emocional del jugador. MIEDO los hace aterrizar y mostrar plataformas ocultas (su luz revela lo invisible). IRA los dispersa en chispas — pierden coordinación y caen, vulnerables al suelo.',
    memoryFragmentHint: 'Los voltios custodian fragmentos de "La llamada que no contesté" o "El mensaje de voz borrado".',
    visualTell: 'Sus ojos (dos píxeles amarillos) parpadean en código morse: "V-E-N" / "V-O-L-V-E". Con MIEDO activo, el parpadeo se sincroniza.',
    encounterTip: 'Activa MIEDO para usarlos como faros. Cambia a IRA para derribarlos y pisarlos como plataformas temporales.',
  },
  petalo: {
    speciesName: 'Pétalo',
    displayName: 'PÉTALO — Raíz Olvidada',
    originMemory: 'La maceta seca en el balcón. "Regálale agua y verás", dijo él. Nara lo hizo. Floreció una sola vez. Nadie lo vio.',
    emotionalResonance: 'CALMA',
    emotionalCounter: 'ALEGRÍA',
    backstory: 'Crecen donde se plantó esperanza y se abandonó. Sus tallos son promesas; sus hojas, excusas. La flor (si florece) dura un frame — un instante de "lo logré" antes de marchitar. No son hostiles: son testigos. Bloquean el paso no por maldad, sino porque crecieron donde Nara necesita pasar.',
    behaviorQuirk: 'Estáticos hasta que el jugador se acerca. Entonces "despiertan": extienden tallos, lanzan semillas lentas. ALEGRÍA los hace florecer instantáneamente (belleza efímera, luego se vuelven inofensivos pétalos voladores). CALMA los hace retractar, encogerse — se puede pasar entre sus raíces.',
    memoryFragmentHint: 'Bajo sus raíces yacen fragmentos de "La semilla que no regué" o "El cumpleaños que olvidé".',
    visualTell: 'Su color cambia: verde pálido (neutral), rosa suave (ALEGRÍA), gris azulado (CALMA). La flor, si aparece, tiene el color de la emoción activa.',
    encounterTip: 'Usa ALEGRÍA para "florecerlos" y cruzarlos como lluvia de pétalos. O CALMA para achicarlos y colarte por debajo.',
  },
  ferrus: {
    speciesName: 'Ferrus',
    displayName: 'FERRUS — Centinela de Chatarra',
    originMemory: 'El armario atascado que nadie quiso arreglar. "Mañana lo hago", dijeron los dos. Mañana nunca llegó.',
    emotionalResonance: 'IRA',
    emotionalCounter: 'CALMA',
    backstory: 'Tornillos, bisagras, llaves perdidas, candados sin combinación. Todo lo que se rompió y se dejó "para después" se fusionó en una forma baja, ancha, impenetrable. No odian — esperan. Su peso es el de todas las tareas postergadas. Sus ojos de óxido brillan con la terquedad de lo inacabado.',
    behaviorQuirk: 'Patrullan lentos, inmoviles hasta que el jugador cruza su línea de vista. Entonces cargan — un tren de mercancías sin freno. IRA los hace vibrar y cargar más rápido, más lejos. CALMA los enfría: su armadura se contrae, pierden impulso, se vuelven escalables.',
    memoryFragmentHint: 'Detrás de ferrus suelen haber fragmentos de "La reparación pendiente" o "La vez que dije ya voy y no fui".',
    visualTell: 'Bajo IRA, sus juntas brillan rojo forge. Bajo CALMA, sueltan vapor blanco y su metal se vuelve mate.',
    encounterTip: 'No los golpees de frente. Usa CALMA para subir sobre su lomo blindado. O IRA para atraer su carga y esquivar en el último momento.',
  },
  hueso: {
    speciesName: 'Hueso',
    displayName: 'HUESO — Polilla Espectral',
    originMemory: 'El esqueleto del pájaro que Tomás encontró en el jardín. Lo enterraron con una ceremonia de tres minutos. Nara aún recuerda la tierra fría en las uñas.',
    emotionalResonance: 'MIEDO',
    emotionalCounter: 'ALEGRÍA',
    backstory: 'Huesos de promesas rotas, envueltos en tela de araña de "ya no importa". Sus alas plegadas son secretos; al abrirse, revelan la estructura hueca de lo que se calló. No persiguen — acechan en esquinas, en techos, en el filo de la visión periférica. Su aleteo no hace sonido: hace eco.',
    behaviorQuirk: 'Vuelan en patrones de "ocho tumbado" (∞), guardando distancia. MIEDO los hace descender, posarse — sus alas se abren y muestran hitboxes frágiles. ALEGRÍA los disuelve en polvo de marfil — no mueren, se "recuerdan" y dejan un fragmento.',
    memoryFragmentHint: 'Donde reposan los huesos, hay fragmentos de "El entierro del pájaro" o "Lo que no dijimos en el funeral".',
    visualTell: 'Con MIEDO, sus cuencas oculares brillan violeta tenue. Con ALEGRÍA, su estructura se vuelve translúcida, casi hermosa.',
    encounterTip: 'Activa MIEDO para bajarlos a tu nivel y golpear sus alas abiertas. O ALEGRÍA para convertirlos directamente en fragmentos de memoria.',
  },
  ratico: {
    speciesName: 'Ratico',
    displayName: 'RÁTICO — Corredor de Zócalo',
    originMemory: 'Los ruidos en la pared a las 3 AM. "Son ratones", dijo Tomás. "No, son los pensamientos que no dejamos salir", pensó Nara.',
    emotionalResonance: 'MIEDO',
    emotionalCounter: 'IRA',
    backstory: 'Bajos, alargados, veloces. Viven en los márgenes: zócalos, conductos, grietas del suelo. Cada ratico es una preocupación pequeña que se reprodujo en la oscuridad: "¿Cerré la llave?", "¿Me verán llorar?", "¿Y si fallo?". No muerden — roen. Dañan la confianza, no la vida.',
    behaviorQuirk: 'Corren en ráfagas: corren -> se detienen -> huelen el aire -> corren. MIEDO los paraliza (se quedan inmóviles, vulnerables). IRA los enloquece: corren en círculos, chocan entre sí, se autolesionan.',
    memoryFragmentHint: 'Siguiendo sus rastros se encuentran fragmentos de "La noche de insomnio" o "La lista de preocupaciones que quemé".',
    visualTell: 'Sus bigotes vibran con la emoción activa. MIEDO: bigotes tiesos. IRA: bigotes erizados, dejan estela de chispas.',
    encounterTip: 'MIEDO los congela — písalos. IRA los vuelve caóticos — atrae a varios y deja que se choquen. Son débiles individualmente, peligrosos en manada.',
  },
  farolin: {
    speciesName: 'Farolín',
    displayName: 'FAROLÍN — Guía de Andén',
    originMemory: 'El farol que Tomás encendía cada tarde esperando el tren de vuelta. "Para que el camino sepa que alguien vuelve", decía.',
    emotionalResonance: 'ALEGRÍA',
    emotionalCounter: 'CALMA',
    backstory: 'Criaturas de musgo y luz cálida. Nacen donde alguien esperó con fe. Sus cuatro patas son constancia; su antena, esperanza. No son enemigos — son hitos. Aparecen en cruces, en decisiones, en "¿por dónde voy?". Su pulso es el latido de "aquí hay camino".',
    behaviorQuirk: 'Deambulan sin rumbo fijo, pero siempre cerca de bifurcaciones. ALEGRÍA intensifica su luz — revelan secretos, abren puertas, marcan atajos. CALMA los apaga: se acurrucan, su luz muere, se vuelven obstáculos inertes (pero su cuerpo blando amortigua caídas).',
    memoryFragmentHint: 'Cada farolín custodia un fragmento de "La espera que valió la pena" o "El regreso que no esperábamos".',
    visualTell: 'Su antena pulsa al ritmo de la música del nivel. Con ALEGRÍA, proyecta un halo cálido de 3 tiles. Con CALMA, parpadea suave.',
    encounterTip: 'Acércate con ALEGRÍA para rebotar sobre su farol y ganar altura. Con CALMA se aquieta y despeja el paso.',
  },
  centella: {
    speciesName: 'Centella',
    displayName: 'CENTELLA — Chispa de Umbral',
    originMemory: 'El chasquido eléctrico de los cables del hospital cuando la cinta cambiaba de cara.',
    emotionalResonance: 'MIEDO',
    emotionalCounter: 'IRA',
    backstory: 'Atacantes a distancia hechos de estática acumulada. Se suspenden en el aire, cargan un pulso ámbar visible y disparan una chispa lenta hacia Nara.',
    behaviorQuirk: 'Avisa durante medio segundo antes de disparar su proyectil. El dash de IRA rompe tanto el disparo como a la propia Centella.',
    memoryFragmentHint: 'Suelen vigilar cruces elevados en Voltaje Nocturno y rutas aéreas.',
    visualTell: 'Su núcleo destella blanco-ámbar 30 frames antes de lanzar el proyectil.',
    encounterTip: 'Esquiva el disparo con salto o Calma, o rómpelo directamente con un dash de IRA.',
  },
  centinela: {
    speciesName: 'Centinela',
    displayName: 'CENTINELA — Guardián del Umbral (Élite)',
    originMemory: 'El peso de las puertas cerradas entre el pasado y la decisión de despertar.',
    emotionalResonance: 'IRA',
    emotionalCounter: 'CALMA',
    backstory: 'Enemigo de élite con 3 puntos de resistencia que protege rutas alternas y pasajes secretos del Andén Cero.',
    behaviorQuirk: 'Avisa y descarga una onda corta sobre el suelo antes de quedar vulnerable. Bajo CALMA sus golpes se ralentizan y abre una ventana amplia.',
    memoryFragmentHint: 'Al caer libera un bono de +20 Estrellas Corazón y despeja el camino hacia recuerdos ocultos.',
    visualTell: 'Muestra 3 barras de resistencia sobre su yelmo y un anillo ámbar previo a su onda.',
    encounterTip: 'Espera el fin de su onda o enfríalo con CALMA; golpéalo 3 veces con dash de IRA.',
  },
};

// ============================================================
// FUNCIÓN DE ACCESO PÚBLICO — Para UI, enciclopedia, diálogos
// ============================================================
function getEnemyLore(species) {
  return ENEMY_LORE[species] || null;
}

function getAllEnemyLore() {
  return ENEMY_LORE;
}

// Función para obtener la pista de fragmento según emoción activa
function getEnemyFragmentHint(species, activeEmotion) {
  const lore = ENEMY_LORE[species];
  if (!lore) return null;

  // Pista base
  let hint = lore.memoryFragmentHint;

  // Modificador según emoción
  if (activeEmotion === lore.emotionalResonance) {
    hint += ' [Resonancia activa: el fragmento brilla más fuerte]';
  } else if (activeEmotion === lore.emotionalCounter) {
    hint += ' [Contrarrestado: el fragmento emerge al calmar/encender]';
  }

  return hint;
}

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
    const now = (typeof AnimationSystem !== 'undefined' && AnimationSystem.simNowMs)
      ? AnimationSystem.simNowMs()
      : (typeof Game !== 'undefined' ? (Game.time || 0) * (1000 / 60) : performance.now());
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
