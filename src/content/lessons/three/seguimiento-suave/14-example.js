function bucle() {

	// 1. Fisica en pasos fijos.
	simularConAcumulador();

	// 2. Copiar transformaciones interpoladas a las mallas.
	sincronizarEscena( alfa );

	// 3. AHORA la camara, con las posiciones ya definitivas.
	actualizarCamara( deltaRender );

	// 4. Dibujar.
	renderer.render( scene, camera );

}
