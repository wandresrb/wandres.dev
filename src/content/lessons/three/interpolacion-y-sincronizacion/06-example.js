while ( acumulador >= PASO && pasos < MAX_PASOS ) {

	for ( const c of cuerpos ) c.guardarPrevio();

	mundo.step();

	for ( const c of cuerpos ) c.capturarActual();

	acumulador -= PASO;
	pasos ++;

}

const alfa = acumulador / PASO;

for ( const c of cuerpos ) c.sincronizar( alfa );
