const tiempos = [];

function registrar( ms ) {

	tiempos.push( ms );
	if ( tiempos.length > 600 ) tiempos.shift();

}

function percentil( p ) {

	const orden = [ ...tiempos ].sort( ( a, b ) => a - b );
	return orden[ Math.floor( orden.length * p ) ];

}

// p50 es la sensacion habitual, p99 es la sensacion de que algo falla.
console.log( percentil( 0.5 ).toFixed( 1 ), percentil( 0.99 ).toFixed( 1 ) );
