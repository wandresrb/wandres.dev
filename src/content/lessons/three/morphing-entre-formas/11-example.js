const retardos = new Float32Array( total );
for ( let i = 0; i < total; i ++ ) retardos[ i ] = Math.random() * 0.5;
geometry.setAttribute( 'aRetardo', new THREE.BufferAttribute( retardos, 1 ) );
