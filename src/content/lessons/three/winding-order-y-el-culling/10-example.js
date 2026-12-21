function invertirCaras( geometria ) {
  const index = geometria.getIndex();

  if ( index !== null ) {
    const a = index.array;
    for ( let i = 0; i < a.length; i += 3 ) {
      const t = a[ i + 1 ];
      a[ i + 1 ] = a[ i + 2 ];
      a[ i + 2 ] = t;
    }
    index.needsUpdate = true;
  } else {
    // Sin índice: hay que intercambiar los vértices en todos los atributos.
    for ( const nombre of Object.keys( geometria.attributes ) ) {
      const attr = geometria.attributes[ nombre ];
      const s = attr.itemSize;
      const a = attr.array;
      for ( let i = 0; i < a.length; i += s * 3 ) {
        for ( let k = 0; k < s; k ++ ) {
          const t = a[ i + s + k ];
          a[ i + s + k ] = a[ i + s * 2 + k ];
          a[ i + s * 2 + k ] = t;
        }
      }
      attr.needsUpdate = true;
    }
  }

  // Las normales siguen apuntando al lado antiguo: hay que voltearlas también.
  const normal = geometria.getAttribute( 'normal' );
  if ( normal !== undefined ) {
    const a = normal.array;
    for ( let i = 0; i < a.length; i ++ ) a[ i ] = - a[ i ];
    normal.needsUpdate = true;
  }
}
