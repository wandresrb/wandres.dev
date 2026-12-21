import * as THREE from 'three';

const caja = new THREE.Box3().setFromObject( modelo );
const centro = caja.getCenter( new THREE.Vector3() );
const tamano = caja.getSize( new THREE.Vector3() );

modelo.position.sub( centro );                   // centrado en el origen
modelo.scale.setScalar( 2 / Math.max( ...tamano.toArray() ) );   // normalizado a 2 unidades
