/* antes: tasklet atómico. después: el mismo lote en un hilo que puede dormir */
static irqreturn_t mi_thread(int irq, void *dev_id)
{
	struct mi_dispositivo *dev = dev_id;

	procesar_lote(dev);   /* ahora sí: mutex, I2C, kmalloc(GFP_KERNEL)... */
	return IRQ_HANDLED;
}
/* el registro con request_threaded_irq sustituye por completo a */
/* tasklet_setup + tasklet_schedule, y borra la mitad superior manual */
