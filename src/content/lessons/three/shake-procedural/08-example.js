// Estructura del grafo:
//   soporte (lo mueve la logica de seguimiento)
//     -> sacudida (solo el shake)
//          -> camera (transformacion local a cero)

const soporte = new THREE.Object3D();
const sacudida = new THREE.Object3D();

scene.add( soporte );
soporte.add( sacudida );
sacudida.add( camera );

camera.position.set( 0, 0, 0 );
camera.rotation.set( 0, 0, 0 );

function actualizar( dt ) {

	// 1. La logica de camara mueve el soporte, sin saber nada del shake.
	dampVector( soporte.position, posDeseada, 4, dt );
	soporte.lookAt( miraActual );

	// 2. El shake solo toca su propio nodo.
	shake.actualizar( dt );
	sacudida.position.copy( shake.posicion );
	sacudida.rotation.copy( shake.rotacion );

}
