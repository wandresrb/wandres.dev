/* Comentarios de bloque estilo kernel */
int funcion_del_kernel(struct dispositivo *dev, int flags)
{                                   /* llave de función en su PROPIA línea */
	int ret;                    /* indentación con TAB (ancho 8) */

	if (flags & OPCION) {       /* llave de bloque en la MISMA línea */
		ret = hacer_algo(dev);
		if (ret)
			return ret; /* return temprano ante error, sin llaves si 1 línea */
	}

	return 0;
}
