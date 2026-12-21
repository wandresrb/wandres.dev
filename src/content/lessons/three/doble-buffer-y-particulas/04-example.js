// Cada hilo lee a sus vecinos: NO es seguro en sitio.
const suavizar = Fn( () => {

	const izq = alturas.element( instanceIndex.sub( 1 ).max( 0 ) );
	const der = alturas.element( instanceIndex.add( 1 ).min( total - 1 ) );

	alturas.element( instanceIndex ).assign( izq.add( der ).mul( 0.5 ) );

} )().compute( total );
