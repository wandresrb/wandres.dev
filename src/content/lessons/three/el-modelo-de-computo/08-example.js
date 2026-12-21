await renderer.init();

const esWebGPU = renderer.backend.isWebGPUBackend === true;
const esWebGL = renderer.backend.isWebGLBackend === true;

if ( ! esWebGPU ) {

	console.warn( 'Sin WebGPU: la simulacion se ejecutara en CPU con menos particulas.' );

}
