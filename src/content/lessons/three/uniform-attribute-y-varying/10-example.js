import { uniformArray } from 'three/tsl';

const uPaleta = uniformArray( [
  new THREE.Color( 0x1f4fd8 ),
  new THREE.Color( 0xff7a3d ),
  new THREE.Color( 0x33ff88 )
] );

// Acceso con un indice, que puede ser un nodo.
const c = uPaleta.element( indice );
