// Inicializacion: una vez, sin bucle de render todavia.
await renderer.computeAsync( rellenar );

// Cada frame: sincrono, dentro del animation loop.
function animate() {

	renderer.compute( actualizar );
	renderer.render( scene, camera );

}

renderer.setAnimationLoop( animate );
