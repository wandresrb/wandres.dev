const posInicio = new THREE.Vector3();
const rotInicio = new THREE.Quaternion();
let fovInicio = 50;

const objetivo = { nodo: null, duracion: 1, t: 1, curva: suavizarEntradaSalida };

function irA( nombre, duracion = 1.2 ) {

	const nodo = encuadres.get( nombre );
	if ( ! nodo ) return;

	// Congelar el estado actual como punto de partida.
	camara.getWorldPosition( posInicio );
	camara.getWorldQuaternion( rotInicio );
	fovInicio = camara.fov;

	objetivo.nodo = nodo;
	objetivo.duracion = duracion;
	objetivo.t = 0;

}

function actualizarTransicion( dt ) {

	if ( objetivo.t >= 1 || objetivo.nodo === null ) return;

	objetivo.t = Math.min( 1, objetivo.t + dt / objetivo.duracion );

	const k = objetivo.curva( objetivo.t );

	const destinoPos = new THREE.Vector3();
	const destinoRot = new THREE.Quaternion();

	objetivo.nodo.getWorldPosition( destinoPos );
	objetivo.nodo.getWorldQuaternion( destinoRot );

	camara.position.lerpVectors( posInicio, destinoPos, k );
	camara.quaternion.slerpQuaternions( rotInicio, destinoRot, k );

	const fovDestino = objetivo.nodo.userData.fov ?? camara.fov;

	if ( camara.fov !== fovDestino ) {

		camara.fov = THREE.MathUtils.lerp( fovInicio, fovDestino, k );
		camara.updateProjectionMatrix();

	}

}

function suavizarEntradaSalida( t ) {

	return t * t * ( 3 - 2 * t );   // smoothstep

}
