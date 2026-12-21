// En el worker:
const posiciones = new Float32Array( n * 3 );
const indices = new Uint32Array( m );

// ... rellenar ...

self.postMessage(
	{ posiciones, indices },
	[ posiciones.buffer, indices.buffer ]   // transferibles: coste cero
);

// En el hilo principal:
worker.onmessage = ( e ) => {

	const geometria = new THREE.BufferGeometry();
	geometria.setAttribute( 'position', new THREE.BufferAttribute( e.data.posiciones, 3 ) );
	geometria.setIndex( new THREE.BufferAttribute( e.data.indices, 1 ) );
	geometria.computeVertexNormals();

};
