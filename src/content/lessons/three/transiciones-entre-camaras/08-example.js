const constante = distanciaInicial * Math.tan( THREE.MathUtils.degToRad( fovInicial ) / 2 );

function dollyZoom( distancia ) {

	camara.fov = THREE.MathUtils.radToDeg( 2 * Math.atan( constante / distancia ) );
	camara.updateProjectionMatrix();

	// Colocar la camara a esa distancia del sujeto, en la misma direccion.
	camara.position.copy( sujeto.position ).addScaledVector( direccion, distancia );

}
