const zona = RAPIER.ColliderDesc.cuboid( 2, 2, 2 )
	.setTranslation( 0, 2, - 10 )
	.setSensor( true );

const colZona = mundo.createCollider( zona );

// Consulta cada paso.
mundo.intersectionPairsWith( colZona, ( otro ) => {

	console.log( 'algo dentro de la zona' );

} );
