import * as THREE from 'three';

function uvPlanarXZ( geometria ) {
  geometria.computeBoundingBox();
  const min = geometria.boundingBox.min;
  const max = geometria.boundingBox.max;

  const du = ( max.x - min.x ) || 1;
  const dv = ( max.z - min.z ) || 1;

  const pos = geometria.getAttribute( 'position' );
  const uv = new Float32Array( pos.count * 2 );

  for ( let i = 0; i < pos.count; i ++ ) {
    uv[ i * 2 + 0 ] = ( pos.getX( i ) - min.x ) / du;
    uv[ i * 2 + 1 ] = ( pos.getZ( i ) - min.z ) / dv;
  }

  geometria.setAttribute( 'uv', new THREE.BufferAttribute( uv, 2 ) );
}
