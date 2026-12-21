const sol = new THREE.DirectionalLight( 0xffffff, 3 );
sol.position.set( 5, 10, 5 );

// SIN esta linea, mover sol.target.position no hace absolutamente nada.
scene.add( sol.target );
scene.add( sol );

sol.target.position.set( -8, 0, 4 );   // ahora si
