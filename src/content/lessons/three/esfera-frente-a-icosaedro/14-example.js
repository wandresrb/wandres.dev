import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const icosfera = mergeVertices( new THREE.IcosahedronGeometry( 1, 6 ) );
console.log( icosfera.attributes.position.count );   // muy por debajo de 2940
