async function medir( { calentamiento = 120, muestras = 600 } = {} ) {

	const tiempos = [];

	// Fase 1: calentar. Se recorre todo el circuito y se descarta.
	for ( let i = 0; i < calentamiento; i ++ ) {

		frameDePrueba();
		await siguienteFrame();

	}

	// Reiniciar el recorrido para que las muestras cubran lo mismo.
	tPrueba = 0;

	// Fase 2: medir.
	for ( let i = 0; i < muestras; i ++ ) {

		tiempos.push( frameDePrueba() );
		await siguienteFrame();

	}

	return resumir( tiempos );

}

function siguienteFrame() {

	return new Promise( ( r ) => requestAnimationFrame( () => r() ) );

}
