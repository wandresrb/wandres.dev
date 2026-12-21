const aplicarFuerza = Fn( ( [ indice, centro, radio ] ) => {

	const p = posiciones.element( indice );
	const v = velocidades.element( indice );

	const d = p.distance( centro );
	const fuerza = radio.sub( d ).max( 0 ).mul( 0.01 );

	v.addAssign( p.sub( centro ).normalize().mul( fuerza ) );

} );

// Se invoca dentro de otro Fn.
const golpe = Fn( () => {

	aplicarFuerza( instanceIndex, posicionClic, float( 3 ) );

} )().compute( total );
