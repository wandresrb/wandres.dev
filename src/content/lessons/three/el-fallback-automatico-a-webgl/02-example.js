constructor( parameters = {} ) {

  let BackendClass;

  if ( parameters.forceWebGL ) {

    BackendClass = WebGLBackend;

  } else {

    BackendClass = WebGPUBackend;

    parameters.getFallback = () => {

      warn( 'WebGPURenderer: WebGPU is not available, running under WebGL2 backend.' );

      return new WebGLBackend( parameters );

    };

  }

  const backend = new BackendClass( parameters );

  super( backend, parameters );
  // ...
}
