// Camara en perspectiva.
raycaster.ray.origin.setFromMatrixPosition( camera.matrixWorld );
raycaster.ray.direction
	.set( coords.x, coords.y, 0.5 )
	.unproject( camera )
	.sub( raycaster.ray.origin )
	.normalize();
