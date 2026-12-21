const TAM = 64;                     // lado del trozo, en unidades de mundo
const RADIO_CARGA = 3;              // en trozos
const RADIO_DESCARGA = 5;           // mayor: histeresis para evitar vaiven

const cargados = new Map();         // clave -> { grupo, estado }
const cola = [];

function clave( cx, cz ) {

	return cx + ',' + cz;

}

function actualizarTrozos( posicion ) {

	const cx = Math.floor( posicion.x / TAM );
	const cz = Math.floor( posicion.z / TAM );

	// Encolar los que faltan, ordenados por distancia.
	const pendientes = [];

	for ( let dz = - RADIO_CARGA; dz <= RADIO_CARGA; dz ++ ) {

		for ( let dx = - RADIO_CARGA; dx <= RADIO_CARGA; dx ++ ) {

			const d2 = dx * dx + dz * dz;
			if ( d2 > RADIO_CARGA * RADIO_CARGA ) continue;

			const k = clave( cx + dx, cz + dz );
			if ( cargados.has( k ) ) continue;

			pendientes.push( { k, cx: cx + dx, cz: cz + dz, d2 } );

		}

	}

	pendientes.sort( ( a, b ) => a.d2 - b.d2 );
	cola.push( ...pendientes );

	// Descargar los que se han alejado mas alla del radio de descarga.
	for ( const [ k, trozo ] of cargados ) {

		const [ tx, tz ] = k.split( ',' ).map( Number );
		const d2 = ( tx - cx ) ** 2 + ( tz - cz ) ** 2;

		if ( d2 > RADIO_DESCARGA * RADIO_DESCARGA ) {

			descargar( k, trozo );

		}

	}

}
