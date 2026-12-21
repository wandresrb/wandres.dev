function coserCostura( geometria ) {
  // Exige geometría sin índice y textura con RepeatWrapping.
  const uv = geometria.getAttribute( 'uv' );

  for ( let i = 0; i < uv.count; i += 3 ) {
    const u0 = uv.getX( i );
    const u1 = uv.getX( i + 1 );
    const u2 = uv.getX( i + 2 );

    if ( Math.max( u0, u1, u2 ) - Math.min( u0, u1, u2 ) > 0.5 ) {
      if ( u0 < 0.5 ) uv.setX( i, u0 + 1 );
      if ( u1 < 0.5 ) uv.setX( i + 1, u1 + 1 );
      if ( u2 < 0.5 ) uv.setX( i + 2, u2 + 1 );
    }
  }

  uv.needsUpdate = true;
}
