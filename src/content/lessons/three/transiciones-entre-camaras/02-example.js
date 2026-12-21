// La unica que dibuja.
const camara = new THREE.PerspectiveCamera( 50, aspecto, 0.1, 200 );
scene.add( camara );

// Encuadres de referencia: Object3D vacios con posicion y orientacion.
const encuadres = new Map();

function definirEncuadre( nombre, posicion, mira, fov = 50 ) {

	const nodo = new THREE.Object3D();
	nodo.position.copy( posicion );
	nodo.lookAt( mira );
	nodo.userData.fov = fov;

	scene.add( nodo );
	encuadres.set( nombre, nodo );

	return nodo;

}

definirEncuadre( 'general', new THREE.Vector3( 0, 8, 14 ), new THREE.Vector3( 0, 1, 0 ), 50 );
definirEncuadre( 'detalle', new THREE.Vector3( 1.5, 1.2, 2 ), new THREE.Vector3( 0, 1, 0 ), 32 );
definirEncuadre( 'cenital', new THREE.Vector3( 0, 20, 0.01 ), new THREE.Vector3( 0, 0, 0 ), 60 );
