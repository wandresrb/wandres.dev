import * as THREE from 'three';

// Por vértice: 3 de posición, 3 de normal, 2 de uv = 8 flotantes.
const entrelazado = new THREE.InterleavedBuffer( datos, 8 );

geometria.setAttribute( 'position', new THREE.InterleavedBufferAttribute( entrelazado, 3, 0 ) );
geometria.setAttribute( 'normal',   new THREE.InterleavedBufferAttribute( entrelazado, 3, 3 ) );
geometria.setAttribute( 'uv',       new THREE.InterleavedBufferAttribute( entrelazado, 2, 6 ) );
