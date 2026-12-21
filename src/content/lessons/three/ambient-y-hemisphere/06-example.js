// Relleno direccional barato: da volumen y color de rebote.
const hemi = new THREE.HemisphereLight( 0xb9d5ff, 0x6b4f3a, 1.2 );
scene.add( hemi );

// Fuente principal: da forma dura, especular y sombra.
const sol = new THREE.DirectionalLight( 0xfff2e0, 3.0 );
sol.position.set( 5, 10, 7 );
sol.castShadow = true;
scene.add( sol );
