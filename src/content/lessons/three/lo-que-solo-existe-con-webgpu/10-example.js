await renderer.init();

const hayComputacion = renderer.backend.constructor.name === 'WebGPUBackend';

if ( hayComputacion ) {

  montarParticulasEnGPU( renderer, 200000 );

} else {

  montarParticulasEnCPU( 8000 );

}
