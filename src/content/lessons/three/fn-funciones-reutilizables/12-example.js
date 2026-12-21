const baseTangente = Fn( () => {

  // Un calculo caro que no depende de nada variable.
  const t = normalize( cross( normalWorld, vec3( 0, 1, 0 ) ) );
  return mat3( t, cross( normalWorld, t ), normalWorld );

} ).once();

// Las tres llamadas comparten un unico calculo.
const a = baseTangente().mul( v1 );
const b = baseTangente().mul( v2 );
const c = baseTangente().mul( v3 );
