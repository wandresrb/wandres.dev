// CORRECTO: el motor calcula la velocidad ficticia y empuja bien a los dinamicos.
plataforma.setNextKinematicTranslation( { x: 0, y: 2 + Math.sin( t ) * 3, z: 0 } );
plataforma.setNextKinematicRotation( q );

// MAL: teletransporta. Los dinamicos encima no se enteran y se quedan atras.
plataforma.setTranslation( { x: 0, y: 2 + Math.sin( t ) * 3, z: 0 }, true );
