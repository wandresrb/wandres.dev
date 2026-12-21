const velocidad = new THREE.Vector3();
const anticipacion = new THREE.Vector3();

function actualizarCamara( dt ) {

	// La velocidad puede venir del motor de fisica o calcularse por diferencias.
	velocidad.copy( objetivo.position ).sub( posicionAnterior ).divideScalar( dt );
	posicionAnterior.copy( objetivo.position );

	// Mirar por delante, proporcional a la velocidad, con un tope.
	anticipacion.copy( velocidad ).multiplyScalar( 0.35 ).clampLength( 0, 6 );

	miraDeseada.copy( objetivo.position ).add( anticipacion ).add( alturaMira );

	suavizar( miraActual, miraDeseada, 6, dt );
	camera.lookAt( miraActual );

}
