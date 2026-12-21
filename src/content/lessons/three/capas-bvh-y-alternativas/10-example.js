const objetivo = new THREE.WebGLRenderTarget( 1, 1 );
const escenaId = new THREE.Scene();
const buffer = new Uint8Array( 4 );

function pickPorGPU( x, y ) {

	// Camara recortada a un solo pixel: el que esta bajo el cursor.
	camera.setViewOffset(
		renderer.domElement.width, renderer.domElement.height,
		x * window.devicePixelRatio | 0, y * window.devicePixelRatio | 0,
		1, 1
	);

	renderer.setRenderTarget( objetivo );
	renderer.render( escenaId, camera );
	renderer.setRenderTarget( null );

	camera.clearViewOffset();

	renderer.readRenderTargetPixels( objetivo, 0, 0, 1, 1, buffer );

	return buffer[ 0 ] + buffer[ 1 ] * 256 + buffer[ 2 ] * 65536;

}
