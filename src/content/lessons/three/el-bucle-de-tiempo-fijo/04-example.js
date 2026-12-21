// TAMBIEN MAL, y peor de lo que parece.
renderer.setAnimationLoop( ( tiempo ) => {

	reloj.update( tiempo );
	mundo.timestep = reloj.getDelta();
	mundo.step();

} );
