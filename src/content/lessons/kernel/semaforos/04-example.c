#include <linux/semaphore.h>

/* desde Linux 6.5, DEFINE_SEMAPHORE lleva el contador explícito */
static DEFINE_SEMAPHORE(sem, 1);	/* binario: actúa como un lock */

static int seccion(void)
{
	if (down_interruptible(&sem))	/* baja; duerme si no hay permiso */
		return -ERESTARTSYS;

	...sección crítica (puede dormir)...

	up(&sem);			/* sube; despierta a un durmiente */
	return 0;
}
