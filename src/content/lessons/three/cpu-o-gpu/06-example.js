// Requiere que el backend tenga habilitadas las marcas temporales.
if ( renderer.hasFeature( 'timestamp-query' ) ) {

	renderer.backend.trackTimestamp = true;

}

async function medirGPU() {

	await renderer.resolveTimestampsAsync( 'render' );

	console.log( 'GPU render:', renderer.info.render.timestamp.toFixed( 2 ), 'ms' );

	await renderer.resolveTimestampsAsync( 'compute' );

	console.log( 'GPU compute:', renderer.info.compute.timestamp.toFixed( 2 ), 'ms' );

}
