const sol = new THREE.DirectionalLight( 0xfff4e5, 3.0 );
sol.position.set( 4, 8, 3 );   // solo define la DIRECCION
scene.add( sol );

// Estos dos casos producen exactamente el mismo sombreado:
sol.position.set( 4, 8, 3 );
sol.position.set( 400, 800, 300 );
