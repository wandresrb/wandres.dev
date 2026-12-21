const PASO_PRUEBA = 1 / 60;   // avanzar siempre lo mismo, cueste lo que cueste

let tPrueba = 0;

function frameDePrueba() {

	colocarCamara( camara, tPrueba );
	actualizarEscena( PASO_PRUEBA );

	const t0 = performance.now();
	renderer.render( scene, camara );
	const t1 = performance.now();

	tPrueba += PASO_PRUEBA;

	return t1 - t0;

}
