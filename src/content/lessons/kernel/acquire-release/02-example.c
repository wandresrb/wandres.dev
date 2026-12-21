/* CPU 0: publica */
data = 42;                        /* rellena el dato */
smp_store_release(&ready, 1);     /* lo publica: data queda visible antes */

/* CPU 1: consume */
if (smp_load_acquire(&ready))     /* se suscribe */
	usar(data);               /* ve data == 42, garantizado */
