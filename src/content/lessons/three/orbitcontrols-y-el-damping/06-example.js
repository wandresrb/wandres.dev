// enableDamping === true
_spherical.theta += _sphericalDelta.theta * dampingFactor;
_spherical.phi += _sphericalDelta.phi * dampingFactor;
target.addScaledVector( _panOffset, dampingFactor );
// ...aplica el resultado a la cámara...
_sphericalDelta.theta *= ( 1 - dampingFactor );
_sphericalDelta.phi *= ( 1 - dampingFactor );
_panOffset.multiplyScalar( 1 - dampingFactor );
