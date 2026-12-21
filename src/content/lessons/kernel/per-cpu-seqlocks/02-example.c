#include <linux/percpu.h>

/* Una copia de 'contador' por CPU */
static DEFINE_PER_CPU(unsigned long, contador);

void incrementar(void)
{
	/* accede a la copia de ESTE núcleo: sin locks, sin barreras */
	this_cpu_inc(contador);
}
