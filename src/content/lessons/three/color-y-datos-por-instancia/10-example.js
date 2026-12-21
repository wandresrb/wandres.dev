const fases = new Float32Array( N );
for ( let i = 0; i < N; i ++ ) fases[ i ] = Math.random() * Math.PI * 2;

geometria.setAttribute( 'aFase', new THREE.InstancedBufferAttribute( fases, 1 ) );
