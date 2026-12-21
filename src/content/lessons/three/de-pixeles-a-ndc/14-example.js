// Camara ortografica.
raycaster.ray.origin
	.set( coords.x, coords.y, ( camera.near + camera.far ) / ( camera.near - camera.far ) )
	.unproject( camera );
raycaster.ray.direction.set( 0, 0, - 1 ).transformDirection( camera.matrixWorld );
