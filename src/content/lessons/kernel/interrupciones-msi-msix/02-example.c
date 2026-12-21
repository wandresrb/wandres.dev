static irqreturn_t midev_isr(int irq, void *data)
{
	struct midev *dev = data;
	u32 status = ioread32(dev->regs + REG_ISR);

	if (!status)
		return IRQ_NONE;   /* no era mia: otra tarjeta comparte la linea */

	ioread32(dev->regs + REG_ISR);           /* leer para hacer ack del nivel */
	iowrite32(status, dev->regs + REG_ISR);  /* limpiar las causas atendidas */
	/* ...procesar el evento... */
	return IRQ_HANDLED;
}
