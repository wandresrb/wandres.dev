function animate() {

	actualizar();
	renderer.render( scene, camera );

	stats.update();      // mide de un frame al siguiente

}
