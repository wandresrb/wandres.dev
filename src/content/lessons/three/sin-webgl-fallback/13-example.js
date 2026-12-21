import WebGL from 'three/addons/capabilities/WebGL.js';

const visor = document.querySelector('.visor');

if (WebGL.isWebGL2Available()) {
  // Solo entonces se sustituye la alternativa por el canvas
  visor.dataset.modo = '3d';
  arrancarEscena(visor);
}
