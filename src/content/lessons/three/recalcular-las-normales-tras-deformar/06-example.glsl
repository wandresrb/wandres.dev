vec3 desplazado( vec3 p ) {
  p.y += altura( p.xz );
  return p;
}

vec3 normalPorDiferencias( vec3 p, float e ) {
  vec3 a = desplazado( p );
  vec3 b = desplazado( p + vec3( e, 0.0, 0.0 ) );
  vec3 c = desplazado( p + vec3( 0.0, 0.0, e ) );
  return normalize( cross( c - a, b - a ) );
}
