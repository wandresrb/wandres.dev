function transicionarAlAcabarElCiclo( saliente, entrante, duracion ) {
  mixer.addEventListener( 'loop', function alCiclar( e ) {
    if ( e.action !== saliente ) return;
    mixer.removeEventListener( 'loop', alCiclar );
    transicionar( saliente, entrante, duracion );
  } );
}
