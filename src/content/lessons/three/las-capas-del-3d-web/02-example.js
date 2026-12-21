import * as THREE from 'three';

const canvas = document.createElement('canvas');
document.body.appendChild(canvas);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(640, 480);

canvas.addEventListener('webglcontextlost', (evento) => {
  // Sin preventDefault el navegador no intentara restaurar el contexto.
  evento.preventDefault();
  console.warn('contexto perdido: todos los recursos de GPU han desaparecido');
});

canvas.addEventListener('webglcontextrestored', () => {
  console.info('contexto restaurado: hay que volver a subirlo todo');
});

// Limites reales del dispositivo, no los que asumes.
const gl = renderer.getContext();
console.log('tamano maximo de textura:', gl.getParameter(gl.MAX_TEXTURE_SIZE));
console.log('unidades de textura:', gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS));
console.log('atributos de vertice:', gl.getParameter(gl.MAX_VERTEX_ATTRIBS));
console.log('revision de three:', THREE.REVISION);
