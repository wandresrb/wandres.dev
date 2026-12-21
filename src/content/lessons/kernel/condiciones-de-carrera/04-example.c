static u64 paquetes_rx;    /* estadistica compartida */

/* Contexto de proceso: lee la estadistica */
static u64 leer_stats(void)
{
	return paquetes_rx;
}

/* Softirq de red: la actualiza en cada paquete */
static void rx_handler(void)
{
	paquetes_rx++;         /* carrera con cualquier lector o con otro RX */
}
