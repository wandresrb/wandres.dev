// enableDamping === false
_spherical.theta += _sphericalDelta.theta;
_spherical.phi += _sphericalDelta.phi;
target.add( _panOffset );
// ...aplica el resultado a la cámara...
_sphericalDelta.set( 0, 0, 0 );
_panOffset.set( 0, 0, 0 );
