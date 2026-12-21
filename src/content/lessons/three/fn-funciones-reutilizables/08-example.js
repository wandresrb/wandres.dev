const brdfSimple = Fn( ( [ n, l, v, rugosidad ] ) => {

  const h = normalize( l.add( v ) );
  const nDotH = dot( n, h ).max( 0 );
  return pow( nDotH, rugosidad.oneMinus().mul( 128 ) );

}, {
  return: 'float',
  n: 'vec3',
  l: 'vec3',
  v: 'vec3',
  rugosidad: 'float'
} );
