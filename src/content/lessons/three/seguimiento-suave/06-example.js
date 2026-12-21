const offsetLocal = new THREE.Vector3( 0, 3, - 8 );
const posDeseada = new THREE.Vector3();

function actualizarCamara( dt ) {

	posDeseada.copy( offsetLocal )
		.applyQuaternion( objetivo.quaternion )
		.add( objetivo.position );

	suavizar( camera.position, posDeseada, 4, dt );

	miraDeseada.copy( objetivo.position );
	suavizar( miraActual, miraDeseada, 8, dt );

	camera.lookAt( miraActual );

}
