import * as THREE from 'three';

const estereo = new THREE.StereoCamera();
estereo.eyeSep = 0.064;

const tamano = new THREE.Vector2();

function renderEstereo( scene, camera ) {
  camera.updateWorldMatrix( true, false );
  estereo.update( camera );

  renderer.getSize( tamano );
  const w = Math.floor( tamano.width * renderer.getPixelRatio() / 2 );
  const h = Math.floor( tamano.height * renderer.getPixelRatio() );

  renderer.setScissorTest( true );

  renderer.setScissor( 0, 0, w, h );
  renderer.setViewport( 0, 0, w, h );
  renderer.render( scene, estereo.cameraL );

  renderer.setScissor( w, 0, w, h );
  renderer.setViewport( w, 0, w, h );
  renderer.render( scene, estereo.cameraR );

  renderer.setScissorTest( false );
}
