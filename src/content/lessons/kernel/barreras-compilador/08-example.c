/* BIEN: una carga real de memoria en cada vuelta */
while (READ_ONCE(ready) == 0)
	cpu_relax();   /* pista al núcleo: es una espera activa */
usar(data);
