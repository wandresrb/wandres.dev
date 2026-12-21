function celdasVisibles( celdaActual, frustum, visitadas = new Set() ) {

	if ( visitadas.has( celdaActual ) ) return visitadas;

	visitadas.add( celdaActual );

	for ( const portal of celdaActual.portales ) {

		if ( ! frustum.intersectsBox( portal.caja ) ) continue;

		// El frustum se estrecha al pasar por el portal.
		const frustumRecortado = recortarPorPortal( frustum, portal );

		celdasVisibles( portal.destino, frustumRecortado, visitadas );

	}

	return visitadas;

}
