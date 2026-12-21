// Cartesianas a esféricas: Spherical.setFromCartesianCoords
radius = Math.sqrt( x * x + y * y + z * z );
theta  = Math.atan2( x, z );                 // ojo: x sobre z, no z sobre x
phi    = Math.acos( clamp( y / radius, - 1, 1 ) );

// Esféricas a cartesianas: Vector3.setFromSphericalCoords
const sinPhiRadius = Math.sin( phi ) * radius;
x = sinPhiRadius * Math.sin( theta );
y = Math.cos( phi ) * radius;
z = sinPhiRadius * Math.cos( theta );
