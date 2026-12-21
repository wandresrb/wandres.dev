// CAPA ESTATICA: arquitectura, mobiliario fijo.
// Iluminacion horneada. Ni recibe ni necesita luces analiticas.
escenario.traverse( ( o ) => {
  if ( ! o.isMesh ) return;
  o.material.lightMap = atlasLightmap;
  o.material.lightMapIntensity = 1.0;
  o.receiveShadow = true;    // para recibir la sombra de lo dinamico
  o.castShadow = false;      // su sombra ya esta en el lightmap
} );

// CAPA DINAMICA: personajes, objetos manipulables.
// Iluminacion de entorno mas una luz con sombra.
scene.environment = pmrem.fromEquirectangular( hdr ).texture;

const sol = new THREE.DirectionalLight( 0xffffff, 0.0 );  // intensity 0
sol.castShadow = true;                                     // solo proyecta
sol.position.set( 6, 12, 4 );
scene.add( sol );

personaje.castShadow = true;
personaje.receiveShadow = true;
