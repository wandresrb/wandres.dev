const geometry = new THREE.IcosahedronGeometry( 1, 6 );
const total = geometry.attributes.position.count;

const semillas = new Float32Array( total );
for ( let i = 0; i < total; i ++ ) semillas[ i ] = Math.random();

geometry.setAttribute( 'aSemilla', new THREE.BufferAttribute( semillas, 1 ) );
