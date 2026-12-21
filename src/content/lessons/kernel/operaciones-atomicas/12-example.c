if (atomic_dec_and_test(&contador)) {
	/* El contador acaba de llegar a 0.
	 * Solo UN hilo puede ver esto: el que hizo el ultimo decremento.
	 * Es el momento seguro para liberar el recurso. */
}
