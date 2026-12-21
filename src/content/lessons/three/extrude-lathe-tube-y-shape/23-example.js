const marcos = curva.computeFrenetFrames( 64, false );
const punto = curva.getPointAt( 0.35, new THREE.Vector3() );
const indice = Math.round( 0.35 * 64 );

objeto.position.copy( punto );
objeto.matrix.makeBasis( marcos.normals[ indice ], marcos.binormals[ indice ], marcos.tangents[ indice ] );
objeto.quaternion.setFromRotationMatrix( objeto.matrix );
