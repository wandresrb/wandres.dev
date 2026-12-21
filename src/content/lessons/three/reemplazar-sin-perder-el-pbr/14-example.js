// Sombras teñidas de azul en lugar de simplemente oscuras.
material.receivedShadowNode = Fn( ( [ sombra ] ) => {
  return sombra.mix( color( 0x1a2a55 ), 1 );
} );
