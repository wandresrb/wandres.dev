const col = RAPIER.ColliderDesc.cuboid( 0.5, 0.5, 0.5 )
	.setFriction( 0.7 )
	.setRestitution( 0.3 )
	.setDensity( 1.5 )
	.setFrictionCombineRule( RAPIER.CoefficientCombineRule.Min )
	.setRestitutionCombineRule( RAPIER.CoefficientCombineRule.Max );
