// Ejemplo minimo: leer una extension propia de nodo y guardar
// sus datos en userData para consumirlos despues.
loader.register( ( parser ) => ( {
  name: 'MIEMPRESA_metadatos',

  createNodeAttachment( nodeIndex ) {
    const nodeDef = parser.json.nodes[ nodeIndex ];
    const ext = nodeDef.extensions?.[ 'MIEMPRESA_metadatos' ];
    if ( ! ext ) return null;

    const marcador = new THREE.Object3D();
    marcador.userData.metadatos = ext;
    return Promise.resolve( marcador );
  },
} ) );
