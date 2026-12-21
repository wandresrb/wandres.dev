if (!test_and_set_bit(FLAG_OCUPADO, &estado)) {
	/* El bit estaba a 0 y lo pusimos NOSOTROS.
	 * Somos el unico que gano la carrera: el recurso es nuestro. */
} else {
	/* Ya estaba a 1: otro lo reclamo antes. Nos retiramos. */
}
