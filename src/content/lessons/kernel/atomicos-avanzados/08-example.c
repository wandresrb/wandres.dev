static atomic_t max_visto = ATOMIC_INIT(0);

static void registra(int valor)
{
	int old = atomic_read(&max_visto);

	while (valor > old) {
		if (atomic_try_cmpxchg(&max_visto, &old, valor))
			break;          /* lo subimos nosotros */
		/* fallo: otro nucleo lo cambio; old ya trae el valor fresco,
		 * el while reevalua si aun somos mayores */
	}
}
