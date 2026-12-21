const reloj = new THREE.Timer();
reloj.connect( document );

function animate( tiempo ) {

	reloj.update( tiempo );
	const delta = Math.min( reloj.getDelta(), 1 / 30 );

	varVel.material.uniforms.delta.value = delta;
	varPos.material.uniforms.delta.value = delta;

	gpu.compute();

	material.uniforms.texturePosicion.value = gpu.getCurrentRenderTarget( varPos ).texture;

	renderer.render( scene, camera );

}
