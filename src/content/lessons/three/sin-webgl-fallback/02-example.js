import WebGL from 'three/addons/capabilities/WebGL.js';

if (!WebGL.isWebGL2Available()) {
  const aviso = WebGL.getWebGL2ErrorMessage();
  contenedor.appendChild(aviso);
} else {
  arrancarEscena();
}
