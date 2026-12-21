mixer.addEventListener( 'finished', ( e ) => {
  e.action;      // la AnimationAction que ha terminado
  e.direction;   // 1 si iba hacia delante, -1 si hacia atras
} );
