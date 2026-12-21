const geometry = new THREE.IcosahedronGeometry( 1, 4 ).toNonIndexed();
const total = geometry.attributes.position.count;   // ahora es 3 * triangulos

// Un valor aleatorio por CARA, replicado en sus tres vertices
const semillas = new Float32Array( total );
for ( let i = 0; i < total; i += 3 ) {
  const r = Math.random();
  semillas[ i ] = r;
  semillas[ i + 1 ] = r;
  semillas[ i + 2 ] = r;
}
geometry.setAttribute( 'aSemilla', new THREE.BufferAttribute( semillas, 1 ) );

// Y el centro de la cara, para poder rotarla sobre si misma
const pos = geometry.attributes.position;
const centros = new Float32Array( total * 3 );
for ( let i = 0; i < total; i += 3 ) {
  const cx = ( pos.getX( i ) + pos.getX( i + 1 ) + pos.getX( i + 2 ) ) / 3;
  const cy = ( pos.getY( i ) + pos.getY( i + 1 ) + pos.getY( i + 2 ) ) / 3;
  const cz = ( pos.getZ( i ) + pos.getZ( i + 1 ) + pos.getZ( i + 2 ) ) / 3;
  for ( let k = 0; k < 3; k ++ ) {
    centros[ ( i + k ) * 3 ] = cx;
    centros[ ( i + k ) * 3 + 1 ] = cy;
    centros[ ( i + k ) * 3 + 2 ] = cz;
  }
}
geometry.setAttribute( 'aCentro', new THREE.BufferAttribute( centros, 3 ) );
