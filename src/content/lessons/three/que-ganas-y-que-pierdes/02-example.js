// Un modulo que exporta un efecto reutilizable.
export function velo( base, intensidad ) {
  const franjas = uv().y.mul( 60 ).sin().mul( 0.5 ).add( 0.5 );
  return mix( base, base.mul( 1.6 ), franjas.mul( intensidad ) );
}
