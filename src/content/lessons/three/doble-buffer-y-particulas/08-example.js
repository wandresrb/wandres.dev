let leerDeA = true;

function simular() {

	renderer.compute( leerDeA ? pasoAB : pasoBA );
	leerDeA = ! leerDeA;

}
