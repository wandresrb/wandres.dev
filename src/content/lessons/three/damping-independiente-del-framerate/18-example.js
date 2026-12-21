function dampVector( actual, destino, lambda, dt ) {

	actual.x = MathUtils.damp( actual.x, destino.x, lambda, dt );
	actual.y = MathUtils.damp( actual.y, destino.y, lambda, dt );
	actual.z = MathUtils.damp( actual.z, destino.z, lambda, dt );

	return actual;

}

function dampQuaternion( actual, destino, lambda, dt ) {

	return actual.slerp( destino, 1 - Math.exp( - lambda * dt ) );

}
