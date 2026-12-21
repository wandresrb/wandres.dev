import { clone } from 'three/addons/utils/SkeletonUtils.js';

const mixers = [];
for ( let i = 0; i < 20; i ++ ) {
  const copia = clone( gltf.scene );          // reconstruye el skinning
  copia.position.x = ( i - 10 ) * 2;
  scene.add( copia );

  const m = new THREE.AnimationMixer( copia ); // un mixer por instancia
  m.clipAction( gltf.animations[ 0 ] )         // el MISMO clip, compartido
   .startAt( Math.random() * 2 )               // desfase para que no vayan al unisono
   .play();
  mixers.push( m );
}

renderer.setAnimationLoop( ( tiempo ) => {
  reloj.update( tiempo );
  const d = reloj.getDelta();          // el mismo delta para los veinte mixers
  for ( const m of mixers ) m.update( d );
  renderer.render( scene, camera );
} );
