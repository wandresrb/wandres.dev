const pos = geometria.getAttribute( 'position' );
const normales = new Float32Array( pos.count * 3 );
const v = new THREE.Vector3();

for ( let i = 0; i < pos.count; i ++ ) {
  v.fromBufferAttribute( pos, i ).normalize();
  v.toArray( normales, i * 3 );
}
geometria.setAttribute( 'normal', new THREE.BufferAttribute( normales, 3 ) );
