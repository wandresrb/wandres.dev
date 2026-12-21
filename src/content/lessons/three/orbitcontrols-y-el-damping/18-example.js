const reloj = new THREE.Timer();
reloj.connect( document );
const FACTOR_BASE = 0.05;   // el que quieres a 60 fps

renderer.setAnimationLoop( ( tiempo ) => {
  reloj.update( tiempo );
  const delta = Math.min( reloj.getDelta(), 0.1 );   // acota los frames sueltos muy lentos
  controls.dampingFactor = 1 - Math.pow( 1 - FACTOR_BASE, delta * 60 );
  controls.update( delta );
  renderer.render( scene, camera );
} );
