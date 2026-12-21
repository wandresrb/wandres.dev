const PRESUPUESTO_MS = 4;   // de los 16.6 disponibles

let procesando = false;

async function procesarCola() {

	if ( procesando ) return;
	procesando = true;

	while ( cola.length > 0 ) {

		const inicio = performance.now();

		// Trabajar mientras quede presupuesto en este frame.
		while ( cola.length > 0 && performance.now() - inicio < PRESUPUESTO_MS ) {

			const tarea = cola.shift();
			await construirTrozo( tarea );

		}

		// Ceder hasta el siguiente frame.
		await nuevoFrame();

	}

	procesando = false;

}

function nuevoFrame() {

	return new Promise( ( resolver ) => requestAnimationFrame( () => resolver() ) );

}
