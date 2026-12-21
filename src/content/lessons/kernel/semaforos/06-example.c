#include <linux/semaphore.h>

#define N_CANALES 4
static DEFINE_SEMAPHORE(canales, N_CANALES);	/* 4 permisos simultáneos */

static int transmitir(const void *datos, size_t n)
{
	/* como mucho 4 tareas aquí a la vez; la quinta duerme hasta que
	 * otra suba su permiso. El acceso puede dormir sin problema. */
	if (down_interruptible(&canales))
		return -ERESTARTSYS;

	...usar uno de los 4 canales...

	up(&canales);		/* devuelve el permiso; puede hacerlo otra tarea */
	return 0;
}
