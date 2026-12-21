import * as THREE from 'three';

const MAXIMO = 5000;
const posiciones = new Float32Array( MAXIMO * 3 );

const geometria = new THREE.BufferGeometry();
const atributo = new THREE.BufferAttribute( posiciones, 3 );
atributo.setUsage( THREE.DynamicDrawUsage );   // antes del primer render
geometria.setAttribute( 'position', atributo );
geometria.setDrawRange( 0, 0 );                // de momento, nada

const linea = new THREE.Line( geometria, new THREE.LineBasicMaterial( { color: 0x89b4fa } ) );
linea.frustumCulled = false;   // la esfera envolvente no describe lo que se dibuja
scene.add( linea );

let n = 0;

function anadirPunto( x, y, z ) {
  if ( n >= MAXIMO ) return;
  posiciones[ n * 3 + 0 ] = x;
  posiciones[ n * 3 + 1 ] = y;
  posiciones[ n * 3 + 2 ] = z;
  n ++;
  geometria.setDrawRange( 0, n );
  atributo.addUpdateRange( ( n - 1 ) * 3, 3 );   // solo el punto nuevo
  atributo.needsUpdate = true;
}
