function resumir( tiempos ) {

	const orden = [ ...tiempos ].sort( ( a, b ) => a - b );
	const pct = ( p ) => orden[ Math.min( orden.length - 1, Math.floor( orden.length * p ) ) ];

	const media = tiempos.reduce( ( a, b ) => a + b, 0 ) / tiempos.length;

	return {
		n: tiempos.length,
		media: + media.toFixed( 2 ),
		p50: + pct( 0.5 ).toFixed( 2 ),
		p95: + pct( 0.95 ).toFixed( 2 ),
		p99: + pct( 0.99 ).toFixed( 2 ),
		max: + orden[ orden.length - 1 ].toFixed( 2 )
	};

}
