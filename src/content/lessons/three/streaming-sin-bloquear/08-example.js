const cederOcioso = ( 'requestIdleCallback' in window )
	? ( fn ) => requestIdleCallback( fn, { timeout: 200 } )
	: ( fn ) => setTimeout( () => fn( { timeRemaining: () => 5 } ), 0 );
