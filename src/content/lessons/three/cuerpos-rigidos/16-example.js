const bala = RAPIER.RigidBodyDesc.dynamic()
	.setTranslation( 0, 1, 0 )
	.setLinvel( 200, 0, 0 )
	.setCcdEnabled( true );

// O despues de crearlo:
cuerpo.enableCcd( true );
