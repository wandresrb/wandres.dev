class Shake {

	constructor() {

		this.ruido = new SimplexNoise();
		this.trauma = 0;
		this.decaimiento = 1.4;    // unidades de trauma por segundo
		this.frecuencia = 14;      // oscilaciones por segundo, aproximadamente
		this.tiempo = 0;

		this.maxPos = 0.35;        // unidades de mundo
		this.maxAng = 0.06;        // radianes

		this.posicion = new THREE.Vector3();
		this.rotacion = new THREE.Euler();

	}

	golpe( cantidad ) {

		this.trauma = Math.min( 1, this.trauma + cantidad );

	}

	actualizar( dt ) {

		this.tiempo += dt;

		this.trauma = Math.max( 0, this.trauma - this.decaimiento * dt );

		// La clave: el trauma se eleva al cuadrado antes de usarse.
		const intensidad = this.trauma * this.trauma;

		const t = this.tiempo * this.frecuencia;

		this.posicion.set(
			this.ruido.noise( t, 0 ) * this.maxPos * intensidad,
			this.ruido.noise( t, 100 ) * this.maxPos * intensidad,
			this.ruido.noise( t, 200 ) * this.maxPos * intensidad * 0.4
		);

		this.rotacion.set(
			this.ruido.noise( t, 300 ) * this.maxAng * intensidad,
			this.ruido.noise( t, 400 ) * this.maxAng * intensidad,
			this.ruido.noise( t, 500 ) * this.maxAng * intensidad
		);

	}

}
