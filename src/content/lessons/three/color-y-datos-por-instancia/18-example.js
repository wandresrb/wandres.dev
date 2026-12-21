// Un color cada cuatro instancias: N/4 entradas en lugar de N.
const tonos = new Float32Array( ( N / 4 ) * 3 );
geometria.setAttribute( 'aTono', new THREE.InstancedBufferAttribute( tonos, 3, false, 4 ) );
