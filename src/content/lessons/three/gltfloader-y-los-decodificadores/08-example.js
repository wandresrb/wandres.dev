const loader = obtenerCargador( renderer );

// Forma con promesa, sin progreso.
const gltf = await loader.loadAsync( '/modelos/coche.glb' );

// Forma con callbacks, con progreso.
loader.load(
  '/modelos/coche.glb',
  ( gltf ) => scene.add( gltf.scene ),
  ( evento ) => {
    // lengthComputable es false si el servidor no manda Content-Length.
    if ( evento.lengthComputable ) {
      console.log( ( evento.loaded / evento.total * 100 ).toFixed( 0 ) + '%' );
    }
  },
  ( error ) => console.error( 'Fallo al cargar', error )
);
