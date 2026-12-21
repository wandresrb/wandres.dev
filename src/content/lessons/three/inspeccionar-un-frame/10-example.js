const escena = pass( scene, camera ).toInspector( 'Escena' );
const desenfocada = gaussianBlur( escena.getTextureNode() ).toInspector( 'Desenfoque' );
