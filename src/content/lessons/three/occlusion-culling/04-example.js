const candidatos = [];

for ( const o of objetosPesados ) {

	o.occlusionTest = true;
	candidatos.push( o );

}

function animate() {

	// Leer el resultado del frame anterior y aplicarlo a este.
	for ( const o of candidatos ) {

		const tapado = renderer.isOccluded( o );

		// Nunca ocultar de golpe: contar frames tapados para evitar parpadeo.
		o.userData.tapadoDesde = tapado ? ( o.userData.tapadoDesde ?? 0 ) + 1 : 0;
		o.visible = o.userData.tapadoDesde < 3;

	}

	renderer.render( scene, camera );

}
