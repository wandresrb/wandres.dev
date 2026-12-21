int old, nuevo;
do {
	old = atomic_read(&v);
	nuevo = alguna_funcion(old);       /* calculo arbitrario */
} while (atomic_cmpxchg(&v, old, nuevo) != old);
