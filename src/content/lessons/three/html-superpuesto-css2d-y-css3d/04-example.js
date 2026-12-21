import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

const rendererEtiquetas = new CSS2DRenderer();
rendererEtiquetas.setSize( window.innerWidth, window.innerHeight );

const dom = rendererEtiquetas.domElement;
dom.style.position = 'absolute';
dom.style.top = '0';
dom.style.left = '0';
dom.style.pointerEvents = 'none';   // sin esto, la capa se traga los eventos del canvas
document.body.appendChild( dom );

// Cada etiqueta que deba ser interactiva recupera los eventos por su cuenta
const div = document.createElement( 'div' );
div.className = 'etiqueta-3d';
div.textContent = 'Turbina';
div.style.pointerEvents = 'auto';
div.addEventListener( 'click', () => console.log( 'clic en la turbina' ) );

const etiqueta = new CSS2DObject( div );
etiqueta.center.set( 0.5, 1 );      // el punto de anclaje es el borde inferior
etiqueta.position.set( 0, 0.9, 0 );
turbina.add( etiqueta );

function tick() {
  controls.update();
  renderer.render( scene, camera );
  rendererEtiquetas.render( scene, camera );   // segunda pasada, misma escena
  requestAnimationFrame( tick );
}
tick();

window.addEventListener( 'resize', () => {
  renderer.setSize( window.innerWidth, window.innerHeight );
  rendererEtiquetas.setSize( window.innerWidth, window.innerHeight );
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
} );
