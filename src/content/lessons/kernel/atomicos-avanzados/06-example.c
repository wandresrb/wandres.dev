int old = atomic_read(&v);
int nuevo;
do {
	nuevo = alguna_funcion(old);
} while (!atomic_try_cmpxchg(&v, &old, nuevo));
/* al salir, el swap tuvo exito; old NO hace falta releerlo */
