import * as THREE from 'three';

const controls = new OrbitaMinima( camera, renderer.domElement );
const reloj = new THREE.Timer();
reloj.connect( document );

renderer.setAnimationLoop( ( tiempo ) => {
  reloj.update( tiempo );
  controls.update( Math.min( reloj.getDelta(), 0.1 ) );
  renderer.render( scene, camera );
} );
