const t = float( 0 ).toVar();

Loop( t.lessThan( 10 ), () => {
  t.addAssign( 1 );
} );
