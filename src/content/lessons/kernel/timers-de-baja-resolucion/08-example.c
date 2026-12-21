static void dev_teardown(struct mi_dispositivo *dev)
{
	/* desde este punto el timer no volvera a rearmarse... */
	dev->apagando = true;
	/* ...y esperamos a que ninguna instancia del callback siga viva */
	timer_delete_sync(&dev->watchdog);
	/* ahora es seguro liberar dev */
}
