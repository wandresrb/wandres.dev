const objetivo = new THREE.Object3D();        // el coche, el personaje
const offset = new THREE.Vector3( 0, 3, - 8 ); // detras y arriba

const posDeseada = new THREE.Vector3();
const miraDeseada = new THREE.Vector3();
const miraActual = new THREE.Vector3();

function actualizarCamara( dt ) {

	// 1. Donde deberia estar la camara.
	posDeseada.copy( objetivo.position ).add( offset );

	// 2. Hacia donde deberia mirar: un poco por encima del objetivo.
	miraDeseada.copy( objetivo.position ).add( new THREE.Vector3( 0, 1.2, 0 ) );

	// 3. Suavizar cada una con su propia constante.
	suavizar( camera.position, posDeseada, 4, dt );
	suavizar( miraActual, miraDeseada, 8, dt );

	camera.lookAt( miraActual );

}
