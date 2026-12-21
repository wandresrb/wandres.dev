function animate() {

	renderer.render( scene, camera );

	// Aqui los contadores corresponden al frame que acabamos de dibujar.
	panel.textContent = `${ drawCalls( renderer ) } dc / ${ renderer.info.render.triangles | 0 } tri`;

}
