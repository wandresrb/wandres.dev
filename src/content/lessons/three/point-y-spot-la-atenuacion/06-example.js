const foco = new THREE.SpotLight( 0xffffff, 500, 0, Math.PI / 8, 0.4, 2 );
foco.position.set( 0, 6, 0 );
scene.add( foco );
scene.add( foco.target );

// Una textura que modula el color de la luz, como un gobo de teatro.
// AVISO: solo tiene efecto si foco.castShadow es true.
foco.map = new THREE.TextureLoader().load( '/gobo.png' );
foco.castShadow = true;
