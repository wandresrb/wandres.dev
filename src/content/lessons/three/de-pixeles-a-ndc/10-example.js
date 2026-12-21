let punteroSucio = false;

canvas.addEventListener( 'pointermove', ( e ) => {

	actualizarPuntero( e, canvas );
	punteroSucio = true;

} );

function animate() {

	if ( punteroSucio ) {

		raycaster.setFromCamera( puntero, camera );
		resolverHover();
		punteroSucio = false;

	}

	renderer.render( scene, camera );

}
