class Rejilla {

	constructor( tamCelda ) {

		this.tam = tamCelda;
		this.celdas = new Map();

	}

	clave( x, y, z ) {

		const cx = Math.floor( x / this.tam );
		const cy = Math.floor( y / this.tam );
		const cz = Math.floor( z / this.tam );

		return cx + ':' + cy + ':' + cz;

	}

	insertar( objeto, posicion ) {

		const k = this.clave( posicion.x, posicion.y, posicion.z );

		let celda = this.celdas.get( k );

		if ( celda === undefined ) {

			celda = [];
			this.celdas.set( k, celda );

		}

		celda.push( objeto );
		objeto.userData.celda = k;

	}

	mover( objeto, posicion ) {

		const nueva = this.clave( posicion.x, posicion.y, posicion.z );
		const vieja = objeto.userData.celda;

		if ( nueva === vieja ) return;      // el caso comun: no hacer nada

		const celdaVieja = this.celdas.get( vieja );
		if ( celdaVieja ) {

			const i = celdaVieja.indexOf( objeto );
			if ( i !== - 1 ) celdaVieja.splice( i, 1 );

		}

		this.insertar( objeto, posicion );

	}

	enRadio( centro, radio, salida = [] ) {

		const r = Math.ceil( radio / this.tam );

		const cx = Math.floor( centro.x / this.tam );
		const cy = Math.floor( centro.y / this.tam );
		const cz = Math.floor( centro.z / this.tam );

		const r2 = radio * radio;

		for ( let z = cz - r; z <= cz + r; z ++ ) {

			for ( let y = cy - r; y <= cy + r; y ++ ) {

				for ( let x = cx - r; x <= cx + r; x ++ ) {

					const celda = this.celdas.get( x + ':' + y + ':' + z );
					if ( celda === undefined ) continue;

					for ( const o of celda ) {

						if ( o.position.distanceToSquared( centro ) <= r2 ) salida.push( o );

					}

				}

			}

		}

		return salida;

	}

}
