const spector = new SPECTOR.Spector();

spector.onCapture.add( ( resultado ) => {

	// El resultado es un objeto JSON con todo el frame.
	console.log( resultado );

} );

// Capturar el proximo frame de este canvas.
document.addEventListener( 'keydown', ( e ) => {

	if ( e.key === 'c' ) spector.captureCanvas( renderer.domElement );

} );
