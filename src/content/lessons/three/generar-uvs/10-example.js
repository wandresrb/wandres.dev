import * as THREE from 'three';

function uvEsferica( geometria ) {
  const pos = geometria.getAttribute( 'position' );
  const uv = new Float32Array( pos.count * 2 );
  const v = new THREE.Vector3();

  for ( let i = 0; i < pos.count; i ++ ) {
    v.fromBufferAttribute( pos, i ).normalize();

    let u = Math.atan2( v.z, - v.x ) / ( Math.PI * 2 );
    if ( u < 0 ) u += 1;

    uv[ i * 2 + 0 ] = u;
    uv[ i * 2 + 1 ] = 0.5 + Math.asin( v.y ) / Math.PI;
  }

  geometria.setAttribute( 'uv', new THREE.BufferAttribute( uv, 2 ) );
}
