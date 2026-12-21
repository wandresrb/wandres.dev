/* forma moderna (transitoria); el kernel quiere eliminar los tasklets */
static void mi_tasklet(struct tasklet_struct *t)
{
	struct mi_dispositivo *dev = from_tasklet(dev, t, tl);

	procesar_lote(dev);   /* contexto atómico: NADA que duerma aquí */
}

/* en probe: */   tasklet_setup(&dev->tl, mi_tasklet);
/* desde la mitad superior: */   tasklet_schedule(&dev->tl);
