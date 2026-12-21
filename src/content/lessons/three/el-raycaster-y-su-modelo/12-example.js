class GrupoConVolumen extends THREE.Group {

	constructor() {

		super();
		this.volumen = new THREE.Sphere();

	}

	raycast( raycaster ) {

		// Si el rayo no toca la esfera del grupo, no hace falta mirar dentro.
		if ( raycaster.ray.intersectsSphere( this.volumen ) === false ) {

			return false;

		}

	}

}
