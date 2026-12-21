const identidad = new THREE.Matrix4();
const giro = new THREE.Matrix4().makeRotationZ( Math.PI / 2 );
const m = new THREE.Matrix4();

for ( let i = 0; i < 16; i ++ ) {
  m.elements[ i ] = 0.5 * identidad.elements[ i ] + 0.5 * giro.elements[ i ];
}

const p = new THREE.Vector3( 1, 0, 0 ).applyMatrix4( m );
console.log( p.length() );   // 0.7071..., no 1
