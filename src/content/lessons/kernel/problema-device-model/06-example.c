/* drivers/base/power/main.c — idea esencial del apagado ordenado */
void dpm_suspend(pm_message_t state)
{
	struct device *dev;

	/* dpm_list guarda los dispositivos en ORDEN DE REGISTRO; como el
	   hijo se registra despues del padre, recorrerla al reves suspende
	   siempre las hojas antes que la raiz de la que dependen */
	list_for_each_entry_reverse(dev, &dpm_list, power.entry)
		device_suspend(dev);
}
