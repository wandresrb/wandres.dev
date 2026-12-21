// MAL: la fisica avanza al ritmo del monitor.
renderer.setAnimationLoop( () => {

	mundo.step();
	sincronizar();
	renderer.render( scene, camera );

} );
