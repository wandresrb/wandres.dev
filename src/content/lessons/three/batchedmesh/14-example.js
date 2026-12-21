const posicion = new THREE.Vector3();
const matriz = new THREE.Matrix4();

function actualizarDetalle( lote, camara, instancias ) {
  for ( const { id, alto, medio, bajo } of instancias ) {
    lote.getMatrixAt( id, matriz );
    posicion.setFromMatrixPosition( matriz );
    const d = posicion.distanceTo( camara.position );

    lote.setGeometryIdAt( id, d < 20 ? alto : d < 60 ? medio : bajo );
  }
}
