int nuevo = atomic_inc_return(&contador);   /* incrementa y DEVUELVE el nuevo valor */
int otro  = atomic_add_return(3, &contador);
int prev  = atomic_fetch_add(3, &contador); /* devuelve el valor ANTERIOR */
