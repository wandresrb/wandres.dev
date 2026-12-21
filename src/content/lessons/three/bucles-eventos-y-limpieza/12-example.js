const cola = [ 'agacharse', 'coger', 'levantarse' ];
let i = 0;

function siguiente() {
  const clip = THREE.AnimationClip.findByName( gltf.animations, cola[ i ] );
  const a = mixer.clipAction( clip );
  a.reset();
  a.setLoop( THREE.LoopOnce );
  a.clampWhenFinished = true;
  a.play();
}

mixer.addEventListener( 'finished', ( e ) => {
  i ++;
  if ( i < cola.length ) siguiente();
  else console.log( 'secuencia completa' );
} );

siguiente();
