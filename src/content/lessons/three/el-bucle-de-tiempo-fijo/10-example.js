const PASO = 1 / 60;        // debe coincidir con mundo.timestep
const MAX_DELTA = 0.25;     // segundos
const MAX_PASOS = 5;

mundo.timestep = PASO;

let acumulador = 0;
let anterior = performance.now() / 1000;

function bucle() {

	const ahora = performance.now() / 1000;
	let delta = ahora - anterior;
	anterior = ahora;

	// Defensa 1: pausas largas no se recuperan.
	if ( delta > MAX_DELTA ) delta = MAX_DELTA;

	acumulador += delta;

	// Defensa 2: limite de pasos por frame.
	let pasos = 0;

	while ( acumulador >= PASO && pasos < MAX_PASOS ) {

		guardarEstadoPrevio();     // antes de cada paso, no una vez por frame
		mundo.step();
		acumulador -= PASO;
		pasos ++;

	}

	if ( pasos === MAX_PASOS ) acumulador = 0;

	// Defensa 3: interpolar el residuo.
	const alfa = acumulador / PASO;
	sincronizarEscena( alfa );

	renderer.render( scene, camera );

}

renderer.setAnimationLoop( bucle );

// Evitar el salto al volver de una pestaña en segundo plano.
document.addEventListener( 'visibilitychange', () => {

	if ( ! document.hidden ) {

		anterior = performance.now() / 1000;
		acumulador = 0;

	}

} );
