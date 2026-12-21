const geometria = new THREE.SphereGeometry( 1, 64, 64 );

const n = geometria.attributes.position.count;
const semillas = new Float32Array( n );
for ( let i = 0; i < n; i ++ ) semillas[ i ] = Math.random();

geometria.setAttribute( 'semilla', new THREE.BufferAttribute( semillas, 1 ) );
