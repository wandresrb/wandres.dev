for ( let i = 0; i < bones.length; i ++ ) {
  _offsetMatrix.multiplyMatrices( bones[ i ].matrixWorld, boneInverses[ i ] );
  _offsetMatrix.toArray( boneMatrices, i * 16 );
}
boneTexture.needsUpdate = true;
