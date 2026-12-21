function auditarPesos( geometry ) {
  const w = geometry.attributes.skinWeight;
  let peor = 0;
  let ceros = 0;
  for ( let i = 0; i < w.count; i ++ ) {
    const s = w.getX( i ) + w.getY( i ) + w.getZ( i ) + w.getW( i );
    peor = Math.max( peor, Math.abs( s - 1 ) );
    if ( s === 0 ) ceros ++;
  }
  console.log( 'desviacion maxima de la suma:', peor.toFixed( 5 ) );
  console.log( 'vertices sin ninguna influencia:', ceros );
}
