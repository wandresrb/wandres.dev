// Comportamiento por defecto: el renderer se encarga.
lod.autoUpdate = true;

// Control manual: util si renderizas con varias camaras.
lod.autoUpdate = false;

function animate() {

	lod.update( camaraPrincipal );
	renderer.render( scene, camaraPrincipal );

}
