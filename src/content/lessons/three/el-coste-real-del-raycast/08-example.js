modelo.traverse( ( o ) => {

	if ( o.isMesh ) o.geometry.computeBoundingBox();

} );
