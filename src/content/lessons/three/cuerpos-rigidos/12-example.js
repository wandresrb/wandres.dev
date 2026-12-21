// Un personaje que no debe volcar.
const personaje = RAPIER.RigidBodyDesc.dynamic()
	.setTranslation( 0, 2, 0 )
	.lockRotations();

// Rotacion permitida solo en Y: una puerta, una torreta.
cuerpo.setEnabledRotations( false, true, false, true );
