/* estado por CPU: cada instancia del softirq toca solo su propia cola */
static DEFINE_PER_CPU(struct cola_rx, colas_rx);

static void net_rx_action(struct softirq_action *h)
{
	struct cola_rx *cola = this_cpu_ptr(&colas_rx);  /* sin locks: es MÍA */
	int presupuesto = 64;                            /* techo de trabajo */

	while (presupuesto-- && !cola_vacia(cola))
		procesar_uno(cola);      /* nadie más toca la cola de esta CPU */
}
