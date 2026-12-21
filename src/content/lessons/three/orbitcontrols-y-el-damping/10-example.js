let hayQueDibujar = true;

controls.addEventListener( 'change', () => { hayQueDibujar = true; } );

renderer.setAnimationLoop( () => {
  if ( controls.enableDamping ) {
    hayQueDibujar = controls.update() || hayQueDibujar;
  }
  if ( hayQueDibujar ) {
    renderer.render( scene, camera );
    hayQueDibujar = false;
  }
} );
