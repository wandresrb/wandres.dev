static irqreturn_t mi_handler(int irq, void *data)
{
	struct mi_dispositivo *dev = data;
	spin_lock(&dev->lock);    /* aquí las IRQ locales ya están off */
	dev->pendientes++;
	spin_unlock(&dev->lock);
	return IRQ_HANDLED;
}
