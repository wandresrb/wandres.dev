const normales = new Float32Array( [
  0, 0, 1,
  0, 0, 1,
  0, 0, 1
] );

const uvs = new Float32Array( [
  0.5, 1.0,
  0.0, 0.0,
  1.0, 0.0
] );

geometria.setAttribute( 'normal', new THREE.BufferAttribute( normales, 3 ) );
geometria.setAttribute( 'uv', new THREE.BufferAttribute( uvs, 2 ) );
