const cuerpo = mundo.createRigidBody( RAPIER.RigidBodyDesc.dynamic() );

// Una mesa: tablero mas cuatro patas, todo en el mismo cuerpo.
mundo.createCollider(
	RAPIER.ColliderDesc.cuboid( 1, 0.05, 0.6 ).setTranslation( 0, 0.75, 0 ),
	cuerpo
);

for ( const [ x, z ] of [ [ 0.9, 0.5 ], [ - 0.9, 0.5 ], [ 0.9, - 0.5 ], [ - 0.9, - 0.5 ] ] ) {

	mundo.createCollider(
		RAPIER.ColliderDesc.cuboid( 0.05, 0.375, 0.05 ).setTranslation( x, 0.375, z ),
		cuerpo
	);

}
