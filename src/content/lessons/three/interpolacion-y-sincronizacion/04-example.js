class Cuerpo {

	constructor( cuerpoFisico, malla ) {

		this.fisico = cuerpoFisico;
		this.malla = malla;

		this.posPrevia = new THREE.Vector3();
		this.rotPrevia = new THREE.Quaternion();

		this.posActual = new THREE.Vector3();
		this.rotActual = new THREE.Quaternion();

		this.leerDelMotor( this.posActual, this.rotActual );
		this.posPrevia.copy( this.posActual );
		this.rotPrevia.copy( this.rotActual );

	}

	leerDelMotor( pos, rot ) {

		const t = this.fisico.translation();
		const r = this.fisico.rotation();

		pos.set( t.x, t.y, t.z );
		rot.set( r.x, r.y, r.z, r.w );

	}

	guardarPrevio() {

		this.posPrevia.copy( this.posActual );
		this.rotPrevia.copy( this.rotActual );

	}

	capturarActual() {

		this.leerDelMotor( this.posActual, this.rotActual );

	}

	sincronizar( alfa ) {

		this.malla.position.lerpVectors( this.posPrevia, this.posActual, alfa );
		this.malla.quaternion.slerpQuaternions( this.rotPrevia, this.rotActual, alfa );

	}

}
