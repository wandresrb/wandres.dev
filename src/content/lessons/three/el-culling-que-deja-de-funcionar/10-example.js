let visibles = 0;
const aux = new THREE.Object3D();

for ( let i = 0; i < TOTAL; i ++ ) {
  if ( ! esVisible( i ) ) continue;
  aux.position.copy( posiciones[ i ] );
  aux.updateMatrix();
  malla.setMatrixAt( visibles ++, aux.matrix );
}

malla.count = visibles;
malla.instanceMatrix.needsUpdate = true;
