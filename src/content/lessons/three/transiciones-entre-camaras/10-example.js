function transicionAutomatica( nombre ) {

	const nodo = encuadres.get( nombre );

	const dirActual = new THREE.Vector3( 0, 0, - 1 ).applyQuaternion( camara.quaternion );
	const dirNueva = new THREE.Vector3( 0, 0, - 1 ).applyQuaternion( nodo.quaternion );

	const angulo = THREE.MathUtils.radToDeg( dirActual.angleTo( dirNueva ) );
	const distancia = camara.position.distanceTo( nodo.position );

	if ( angulo > 60 && distancia > 15 ) {

		cortarA( nombre );          // muy distinto: mejor cortar

	} else {

		irA( nombre, 0.9 );         // relacionado: transicion

	}

}
