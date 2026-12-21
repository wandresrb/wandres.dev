function cascoDesdeMalla( malla ) {

	const g = malla.geometry;
	const pos = g.getAttribute( 'position' );

	// convexHull espera un Float32Array plano de coordenadas.
	const puntos = new Float32Array( pos.count * 3 );

	for ( let i = 0; i < pos.count; i ++ ) {

		puntos[ i * 3 + 0 ] = pos.getX( i );
		puntos[ i * 3 + 1 ] = pos.getY( i );
		puntos[ i * 3 + 2 ] = pos.getZ( i );

	}

	return RAPIER.ColliderDesc.convexHull( puntos );

}
