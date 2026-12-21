const MAX_PASOS = 5;

let pasos = 0;
while ( acumulador >= PASO && pasos < MAX_PASOS ) {

	mundo.step();
	acumulador -= PASO;
	pasos ++;

}

// Si hemos tocado el limite, la deuda es incobrable. Descártala.
if ( pasos === MAX_PASOS ) acumulador = 0;
