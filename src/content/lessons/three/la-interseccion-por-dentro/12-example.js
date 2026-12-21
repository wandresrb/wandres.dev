const malla = new THREE.InstancedMesh( geometria, material, 5000 );

// ... rellenar matrices con setMatrixAt ...

const hits = raycaster.intersectObject( malla, false );

if ( hits.length > 0 ) {

	const id = hits[ 0 ].instanceId;

	// Cambiar el color solo de esa instancia.
	malla.setColorAt( id, new THREE.Color( 0xff4444 ) );
	malla.instanceColor.needsUpdate = true;

	// O leer y modificar su matriz.
	const m = new THREE.Matrix4();
	malla.getMatrixAt( id, m );

}
