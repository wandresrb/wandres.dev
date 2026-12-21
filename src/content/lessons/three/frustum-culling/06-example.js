malla.setMatrixAt( i, matriz );
malla.instanceMatrix.needsUpdate = true;
malla.computeBoundingSphere();      // si no, el culling usa datos viejos
