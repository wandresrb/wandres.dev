// Acumular el frame completo.
renderer.info.autoReset = false;

function animate() {

	renderer.info.reset();          // una vez, al principio del frame

	renderer.setRenderTarget( objetivoReflejo );
	renderer.render( scene, camaraReflejo );

	renderer.setRenderTarget( null );
	renderer.render( scene, camera );

	composer.render();

	// Ahora info contiene la suma de los tres.
	medir( renderer.info );

}
