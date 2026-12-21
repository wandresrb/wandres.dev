function trimeshDesdeMalla( malla ) {

	const g = malla.geometry.index !== null
		? malla.geometry
		: malla.geometry.toNonIndexed();

	const pos = g.getAttribute( 'position' );
	const vertices = new Float32Array( pos.array );

	const indices = g.index
		? new Uint32Array( g.index.array )
		: new Uint32Array( Array.from( { length: pos.count }, ( _, i ) => i ) );

	return RAPIER.ColliderDesc.trimesh( vertices, indices );

}
