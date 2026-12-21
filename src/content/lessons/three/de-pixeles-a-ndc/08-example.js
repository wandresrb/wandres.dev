canvas.addEventListener( 'pointerdown', ( e ) => {

	canvas.setPointerCapture( e.pointerId );

} );

canvas.addEventListener( 'pointerup', ( e ) => {

	canvas.releasePointerCapture( e.pointerId );

} );
