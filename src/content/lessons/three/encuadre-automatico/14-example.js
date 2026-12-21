function encuadrarEsfera( camara, objeto, margen = 1.2 ) {

	const caja = new THREE.Box3().setFromObject( objeto, true );
	const esfera = caja.getBoundingSphere( new THREE.Sphere() );

	const fovV = THREE.MathUtils.degToRad( camara.fov );
	const fovH = 2 * Math.atan( Math.tan( fovV / 2 ) * camara.aspect );
	const menor = Math.min( fovV, fovH );

	const d = ( esfera.radius * margen ) / Math.sin( menor / 2 );

	// Colocar la camara en su direccion actual, a esa distancia del centro.
	const direccion = new THREE.Vector3();
	camara.getWorldDirection( direccion );

	camara.position.copy( esfera.center ).addScaledVector( direccion, - d );
	camara.lookAt( esfera.center );

	// Ajustar los planos de recorte al objeto.
	camara.near = Math.max( d - esfera.radius * 2, d / 1000 );
	camara.far = d + esfera.radius * 2;
	camara.updateProjectionMatrix();

	return { centro: esfera.center, distancia: d };

}
