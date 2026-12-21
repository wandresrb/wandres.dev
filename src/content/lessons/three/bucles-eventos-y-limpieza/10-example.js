mixer.addEventListener( 'loop', ( e ) => {
  e.action;      // la accion que ha ciclado
  e.loopDelta;   // cuantas vueltas ha dado en este update, con signo
} );
