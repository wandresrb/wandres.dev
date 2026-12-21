const origen = new THREE.IcosahedronGeometry( 1, 5 ).toNonIndexed();
const total = origen.attributes.position.count;

// Un destino cualquiera con el mismo numero de vertices
const destino = new THREE.TorusKnotGeometry( 0.7, 0.25, 200, 32 ).toNonIndexed();

if ( destino.attributes.position.count !== total ) {
  throw new Error( 'Los recuentos de vertices no coinciden' );
}

origen.setAttribute( 'aDestino', destino.attributes.position.clone() );
