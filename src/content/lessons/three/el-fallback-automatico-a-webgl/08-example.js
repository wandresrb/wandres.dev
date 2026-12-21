const params = new URLSearchParams( location.search );

const renderer = new THREE.WebGPURenderer( {
  antialias: true,
  forceWebGL: params.has( 'webgl' )
} );
