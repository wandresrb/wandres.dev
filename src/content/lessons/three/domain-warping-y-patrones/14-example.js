// Hornear un patron procedural a textura, una vez
function hornear( renderer, materialPatron, lado ) {
  const objetivo = new THREE.WebGLRenderTarget( lado, lado, {
    colorSpace: THREE.SRGBColorSpace,
    minFilter: THREE.LinearMipmapLinearFilter,
    magFilter: THREE.LinearFilter,
    generateMipmaps: true,
  } );

  const quad = new THREE.Mesh( new THREE.PlaneGeometry( 2, 2 ), materialPatron );
  const escena = new THREE.Scene().add( quad );
  const camara = new THREE.OrthographicCamera( -1, 1, 1, -1, 0.1, 10 );
  camara.position.z = 1;

  renderer.setRenderTarget( objetivo );
  renderer.render( escena, camara );
  renderer.setRenderTarget( null );

  quad.geometry.dispose();
  return objetivo.texture;
}
