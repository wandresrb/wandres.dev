async function arrancar() {

  const renderer = new THREE.WebGPURenderer( { antialias: true } );

  try {

    await renderer.init();

  } catch ( error ) {

    // Ni WebGPU ni el respaldo de WebGL2 han funcionado.
    mostrarMensajeSinSoporte( error );
    return;

  }

  document.body.appendChild( renderer.domElement );
  montarEscena( renderer );

}
