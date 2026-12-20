# Changelog — Sistema Cinematográfico (v3.1)

- **Integración segura de Nara v3.1 en cinemáticas:**
  - `js/16_cinematics.js`, `js/30_memory_cinematics.js`, `js/34_boss_intro_cinematics.js` ahora invocan `drawNaraCinematic(...)`, eliminando desapariciones por `globalAlpha`/`filter` residuales, emociones `'neutral'` inválidas o desfase vertical (`L3` Boss Intro).
  - `closeCinematic()` verifica si existe `Game.currentLevel` antes de devolver `Game.state = 'playing'` (evitando excepciones al cerrar cinemáticas desde el menú).
- **Layout cinematográfico `960 × 540` y `1280 × 720` (`css/styles.css`):**
  - Fondo sólido opaco `#070b11` en `#storyIntro` y `#cinematic`, y flujo vertical sin solapamiento entre canvas, caja de diálogo y botones.
- **5 motivos regionales y coordinación de banners (`js/46_cinematic_director.js`, `js/45_social_world.js`):**
  - Cada una de las 5 regiones muestra su propio motivo visual en el banner de llegada (`ira`, `calma`, `miedo`, `alegria`, `prism`) y en la microescena de recogida de fragmentos.
  - El banner de entrada a Refugio (`SocialWorld.bannerTimer`) espera a que termine el banner de estación para evitar superposición.
