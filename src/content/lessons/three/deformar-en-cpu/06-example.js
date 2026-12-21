// MAL: la deformación se acumula sobre la anterior.
for ( let i = 0; i < pos.count; i ++ ) {
  pos.setY( i, pos.getY( i ) + Math.sin( t ) * 0.01 );
}
