const soloYaw = new THREE.Quaternion();
const euler = new THREE.Euler();

function offsetConGiro( objetivo, offsetLocal, salida ) {

	euler.setFromQuaternion( objetivo.quaternion, 'YXZ' );
	soloYaw.setFromEuler( new THREE.Euler( 0, euler.y, 0, 'YXZ' ) );

	return salida.copy( offsetLocal ).applyQuaternion( soloYaw );

}
