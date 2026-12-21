import * as THREE from 'three';

const reloj = new THREE.Timer();
reloj.connect( document );

renderer.setAnimationLoop( ( tiempo ) => {
  reloj.update( tiempo );
  const delta = Math.min( reloj.getDelta(), 0.1 );
  controls.update( delta );
  renderer.render( scene, camera );
} );
