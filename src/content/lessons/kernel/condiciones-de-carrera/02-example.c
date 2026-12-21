static int contador;   /* compartido, sin proteccion */

static void incrementa(void)
{
	contador++;    /* parece una sola operacion... no lo es */
}
