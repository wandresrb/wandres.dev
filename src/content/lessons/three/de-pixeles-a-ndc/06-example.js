const canvas = renderer.domElement;

canvas.addEventListener( 'pointermove', ( e ) => {

	actualizarPuntero( e, canvas );

} );

canvas.addEventListener( 'pointerdown', ( e ) => {

	if ( ! e.isPrimary ) return;         // ignora dedos secundarios en multitactil

	actualizarPuntero( e, canvas );
	seleccionar();

} );
