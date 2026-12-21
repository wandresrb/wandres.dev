static int contador;              /* compartido, sin proteger */

void hilo_a(void) { contador++; }         /* escritura plana */
void hilo_b(void) { usar(contador); }     /* lectura plana  -> DATA RACE */
