#include <linux/smp.h>
#include <linux/cpumask.h>

/* Esta funcion puede correr a la vez en varios nucleos */
static void driver_read(void)
{
	unsigned int cpu = smp_processor_id();   /* nucleo actual */

	pr_info("driver_read en CPU %u de %u activas\n",
		cpu, num_online_cpus());
	/* Si aqui tocas datos globales, otra CPU ya puede estar tocandolos */
}
