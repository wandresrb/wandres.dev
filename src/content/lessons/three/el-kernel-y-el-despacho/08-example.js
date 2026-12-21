// count = 200000. Three.js calcula los workgroups y añade la comprobacion de limite.
const a = kernel().compute( 200000 );

// dispatchSize = [ 64, 64, 1 ]. Se despachan 64*64 workgroups. Sin comprobacion.
const b = kernel().compute( [ 64, 64, 1 ] );
