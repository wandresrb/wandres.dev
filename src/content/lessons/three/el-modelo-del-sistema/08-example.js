// Diagnostico rapido cuando "no se mueve nada":
gltf.animations[ 0 ].tracks.forEach( ( t ) => {
  const nodo = t.name.split( '.' )[ 0 ];
  const existe = gltf.scene.getObjectByName( nodo ) !== undefined;
  if ( ! existe ) console.warn( 'Pista huerfana:', t.name );
} );
