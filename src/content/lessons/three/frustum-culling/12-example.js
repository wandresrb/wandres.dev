const frustum = new THREE.Frustum();
const matriz = new THREE.Matrix4();

function actualizarRegiones( camara ) {

	matriz.multiplyMatrices( camara.projectionMatrix, camara.matrixWorldInverse );
	frustum.setFromProjectionMatrix( matriz, THREE.WebGLCoordinateSystem );

	for ( const region of regiones ) {

		region.grupo.visible = frustum.intersectsBox( region.caja );

	}

}
