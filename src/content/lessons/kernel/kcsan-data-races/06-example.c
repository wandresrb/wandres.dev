/* 1. El dato tiene dueno: protégelo con un lock */
spin_lock(&lock);
contador++;
spin_unlock(&lock);

/* 2. Estado compartido de una sola palabra, sin lock pero marcado */
WRITE_ONCE(bandera, 1);
if (READ_ONCE(bandera))
	reaccionar();

/* 3. Carrera intencionada y benigna, documentada para KCSAN */
if (data_race(cache_quiza_sucia))
	revalidar();
