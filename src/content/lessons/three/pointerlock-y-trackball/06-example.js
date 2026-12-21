const boton = document.querySelector( '#jugar' );

boton.addEventListener( 'click', () => controls.lock() );

controls.addEventListener( 'lock', () => { boton.hidden = true; } );
controls.addEventListener( 'unlock', () => { boton.hidden = false; } );
