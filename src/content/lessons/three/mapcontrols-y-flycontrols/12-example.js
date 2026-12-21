addEventListener( 'keydown', ( e ) => {
  if ( e.code === 'ShiftLeft' ) controls.movementSpeed = 40;
} );
addEventListener( 'keyup', ( e ) => {
  if ( e.code === 'ShiftLeft' ) controls.movementSpeed = 10;
} );
