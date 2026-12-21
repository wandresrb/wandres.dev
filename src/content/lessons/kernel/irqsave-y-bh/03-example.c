/* manejador de la interrupción, en el MISMO núcleo */
static irqreturn_t mi_handler(int irq, void *data)
{
	struct mi_dispositivo *dev = data;
	spin_lock(&dev->lock);   /* gira esperando... a un lock que TÚ tienes */
	dev->pendientes++;
	spin_unlock(&dev->lock);
	return IRQ_HANDLED;
}
