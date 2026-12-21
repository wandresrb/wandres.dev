// Normales en enteros de 16 bits normalizados: la mitad de memoria, sin diferencia visible.
const n = geometria.attributes.normal;
const comprimidas = new Int16Array( n.count * 3 );
for ( let i = 0; i < n.count * 3; i ++ ) {
  comprimidas[ i ] = Math.round( THREE.MathUtils.clamp( n.array[ i ], - 1, 1 ) * 32767 );
}
geometria.setAttribute( 'normal', new THREE.Int16BufferAttribute( comprimidas, 3, true ) );
