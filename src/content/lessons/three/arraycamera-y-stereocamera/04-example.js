import * as THREE from 'three';

const renderer = new THREE.WebGLRenderer( { canvas, antialias: true } );
renderer.setPixelRatio( Math.min( window.devicePixelRatio, 2 ) );
renderer.setSize( window.innerWidth, window.innerHeight );

const ANCHO = window.innerWidth * renderer.getPixelRatio();
const ALTO = window.innerHeight * renderer.getPixelRatio();

function subcamara( x, y, w, h, posicion ) {
  const c = new THREE.PerspectiveCamera( 45, w / h, 0.5, 200 );
  c.viewport = new THREE.Vector4( Math.floor( x ), Math.floor( y ), Math.ceil( w ), Math.ceil( h ) );
  c.position.copy( posicion );
  c.lookAt( 0, 0, 0 );
  c.updateMatrixWorld();
  return c;
}

const mitadX = ANCHO / 2;
const camaras = [
  subcamara( 0, 0, mitadX, ALTO, new THREE.Vector3( 0, 5, 20 ) ),
  subcamara( mitadX, 0, mitadX, ALTO, new THREE.Vector3( 20, 5, 0 ) )
];

const camera = new THREE.ArrayCamera( camaras );

renderer.setAnimationLoop( () => {
  renderer.render( scene, camera );   // una sola llamada, dos vistas
} );
