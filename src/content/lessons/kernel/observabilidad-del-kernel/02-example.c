static int mi_funcion_caliente(struct request *rq)
{
	pr_info("entrando con %u bytes\n", blk_rq_bytes(rq)); /* recompilar + reiniciar */
	/* ... y ademas cada llamada serializa en el lock de la consola ... */
	return procesar(rq);
}
