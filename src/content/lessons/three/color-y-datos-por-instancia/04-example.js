// Lo que hace InstancedMesh la primera vez que llamas a setColorAt:
this.instanceColor = new THREE.InstancedBufferAttribute(
  new Float32Array( this.instanceMatrix.count * 3 ).fill( 1 ), 3
);
