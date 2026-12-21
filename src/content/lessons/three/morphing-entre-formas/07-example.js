const geometry = new THREE.BoxGeometry( 1, 1, 1, 16, 16, 16 );

const inflado = geometry.attributes.position.clone();
const v = new THREE.Vector3();
for ( let i = 0; i < inflado.count; i ++ ) {
  v.fromBufferAttribute( inflado, i ).normalize().multiplyScalar( 0.75 );
  inflado.setXYZ( i, v.x, v.y, v.z );
}

geometry.morphAttributes.position = [ inflado ];
geometry.morphTargetsRelative = false;   // posiciones absolutas, no deltas

const mesh = new THREE.Mesh( geometry, material );
mesh.morphTargetInfluences[ 0 ] = 0.5;
