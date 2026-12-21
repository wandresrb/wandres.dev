function distanciaParaEncuadrar( camara, tamano, margen = 1.2 ) {

	const fovV = THREE.MathUtils.degToRad( camara.fov );
	const tanV = Math.tan( fovV / 2 );
	const tanH = tanV * camara.aspect;

	// Profundidad del objeto: hay que salir de su mitad para no meterse dentro.
	const mitadProfundidad = tamano.z / 2;

	const dV = ( tamano.y / 2 ) / tanV;
	const dH = ( tamano.x / 2 ) / tanH;

	return Math.max( dV, dH ) * margen + mitadProfundidad;

}
