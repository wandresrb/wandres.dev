// Con rama: potencialmente divergente.
If( v.lessThan( 0 ), () => { v.assign( float( 0 ) ); } );

// Sin rama: siempre el mismo coste, sin divergencia.
v.assign( v.max( 0 ) );
