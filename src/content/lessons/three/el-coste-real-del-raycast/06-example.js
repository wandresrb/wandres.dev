function medirRaycast( raycaster, objetos, repeticiones = 200 ) {

	const buffer = [];

	// Calentamiento: evita medir la compilacion JIT.
	for ( let i = 0; i < 20; i ++ ) {

		buffer.length = 0;
		raycaster.intersectObjects( objetos, false, buffer );

	}

	const t0 = performance.now();

	for ( let i = 0; i < repeticiones; i ++ ) {

		buffer.length = 0;
		raycaster.intersectObjects( objetos, false, buffer );

	}

	const t1 = performance.now();

	return ( t1 - t0 ) / repeticiones;

}

console.log( medirRaycast( raycaster, mallas ).toFixed( 3 ), 'ms por raycast' );
