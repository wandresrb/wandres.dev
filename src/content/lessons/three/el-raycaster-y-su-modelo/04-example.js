raycaster.set( nuevoOrigen, nuevaDireccion );

// O tocar el Ray directamente.
raycaster.ray.origin.copy( jugador.position );
raycaster.ray.direction.set( 0, - 1, 0 );
