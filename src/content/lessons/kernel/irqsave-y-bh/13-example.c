struct mi_dispositivo {
	spinlock_t   lock;
	u32          cola[64];
	unsigned int cabeza, rabo;
};

/* proceso: saca un evento de la cola */
static int sacar_evento(struct mi_dispositivo *dev, u32 *out)
{
	unsigned long flags;
	int ret = -EAGAIN;

	spin_lock_irqsave(&dev->lock, flags);
	if (dev->cabeza != dev->rabo) {
		*out = dev->cola[dev->cabeza % 64];
		dev->cabeza++;
		ret = 0;
	}
	spin_unlock_irqrestore(&dev->lock, flags);
	return ret;
}

/* IRQ: mete un evento; las IRQ locales ya están off, basta spin_lock */
static irqreturn_t mi_handler(int irq, void *data)
{
	struct mi_dispositivo *dev = data;

	spin_lock(&dev->lock);
	dev->cola[dev->rabo % 64] = leer_hw(dev);
	dev->rabo++;
	spin_unlock(&dev->lock);
	return IRQ_HANDLED;
}
