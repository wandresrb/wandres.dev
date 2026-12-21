import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

const controls = new PointerLockControls( camera, renderer.domElement );
document.querySelector( '#jugar' ).addEventListener( 'click', () => controls.lock() );

const teclas = new Set();
addEventListener( 'keydown', ( e ) => teclas.add( e.code ) );
addEventListener( 'keyup', ( e ) => teclas.delete( e.code ) );

const ACELERACION = 60;   // unidades por segundo al cuadrado
const ROZAMIENTO = 10;    // inverso de segundos
let vAdelante = 0;
let vLateral = 0;

const reloj = new THREE.Timer();
reloj.connect( document );

renderer.setAnimationLoop( ( tiempo ) => {
  reloj.update( tiempo );
  const delta = Math.min( reloj.getDelta(), 0.1 );

  if ( controls.isLocked ) {
    const adelante = ( teclas.has( 'KeyW' ) ? 1 : 0 ) - ( teclas.has( 'KeyS' ) ? 1 : 0 );
    const lateral  = ( teclas.has( 'KeyD' ) ? 1 : 0 ) - ( teclas.has( 'KeyA' ) ? 1 : 0 );
    const norma = Math.hypot( adelante, lateral ) || 1;   // la diagonal no acelera más

    vAdelante += ( adelante / norma ) * ACELERACION * delta;
    vLateral  += ( lateral / norma ) * ACELERACION * delta;

    const decaimiento = Math.exp( - ROZAMIENTO * delta );  // independiente del framerate
    vAdelante *= decaimiento;
    vLateral  *= decaimiento;

    controls.moveForward( vAdelante * delta );
    controls.moveRight( vLateral * delta );
  }

  renderer.render( scene, camera );
} );
