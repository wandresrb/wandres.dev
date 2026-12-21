import * as THREE from 'three';

const canvas = document.querySelector( '#escena' );
const renderer = new THREE.WebGLRenderer( { canvas, antialias: true } );
renderer.setPixelRatio( Math.min( window.devicePixelRatio, 2 ) );
renderer.setSize( window.innerWidth, window.innerHeight );

const scene = new THREE.Scene();
scene.background = new THREE.Color( 0x11111b );

const camera = new THREE.PerspectiveCamera(
  50,                                       // FOV vertical en grados
  window.innerWidth / window.innerHeight,   // aspecto
  0.1,                                      // near
  100                                       // far
);
camera.position.set( 0, 1.5, 5 );
camera.lookAt( 0, 0, 0 );

const cubo = new THREE.Mesh(
  new THREE.BoxGeometry( 1, 1, 1 ),
  new THREE.MeshNormalMaterial()
);
scene.add( cubo );

addEventListener( 'resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();          // sin esto la imagen sale estirada
  renderer.setSize( window.innerWidth, window.innerHeight );
} );

renderer.setAnimationLoop( () => {
  cubo.rotation.y += 0.01;
  renderer.render( scene, camera );
} );
