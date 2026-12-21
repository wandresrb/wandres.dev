const rejilla = Fn( ( { coord, celdas, grosor } ) => {

  const g = coord.mul( celdas ).fract().sub( 0.5 ).abs();
  return min( g.x, g.y ).smoothstep( 0, grosor );

} );

const linea = rejilla( { coord: uv(), celdas: 12, grosor: 0.05 } );
