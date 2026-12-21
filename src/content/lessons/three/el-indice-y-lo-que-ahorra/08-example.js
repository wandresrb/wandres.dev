import { estimateBytesUsed } from 'three/addons/utils/BufferGeometryUtils.js';

const indexada = new THREE.PlaneGeometry( 10, 10, 100, 100 );
const suelta = indexada.toNonIndexed();

console.log( estimateBytesUsed( indexada ), estimateBytesUsed( suelta ) );
console.log( indexada.attributes.position.count, suelta.attributes.position.count );
