static DECLARE_WAIT_QUEUE_HEAD(cola);
static bool hay_datos;

/* consumidor: duerme hasta que haya datos */
static int consumir(void)
{
	if (wait_event_interruptible(cola, hay_datos))
		return -ERESTARTSYS;		/* señal durante la espera */
	...procesar los datos...
	return 0;
}

/* productor: publica y despierta */
static void producir(void)
{
	hay_datos = true;
	wake_up_interruptible(&cola);
}
