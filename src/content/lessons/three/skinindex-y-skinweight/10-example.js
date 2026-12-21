vector.fromBufferAttribute( skinWeight, i );
const scale = 1.0 / vector.manhattanLength();
if ( scale !== Infinity ) vector.multiplyScalar( scale );
else vector.set( 1, 0, 0, 0 );
skinWeight.setXYZW( i, vector.x, vector.y, vector.z, vector.w );
