import { MathUtils } from 'three';

function suavizar( vector, destino, lambda, dt ) {

	vector.x = MathUtils.damp( vector.x, destino.x, lambda, dt );
	vector.y = MathUtils.damp( vector.y, destino.y, lambda, dt );
	vector.z = MathUtils.damp( vector.z, destino.z, lambda, dt );

}
