const adapter = ( typeof navigator !== 'undefined' ) ? await navigator.gpu.requestAdapter( adapterOptions ) : null;

if ( adapter === null ) {

  throw new Error( 'WebGPUBackend: Unable to create WebGPU adapter.' );

}
