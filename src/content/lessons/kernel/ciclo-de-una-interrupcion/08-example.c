static irqreturn_t mi_handler(int irq, void *dev_id)
{
	struct mi_dispositivo *dev = dev_id;
	u32 status;

	status = readl(dev->regs + REG_INT_STATUS);
	if (!(status & INT_MINE))
		return IRQ_NONE;                 /* no fui yo: comparto la línea */

	writel(status, dev->regs + REG_INT_ACK); /* reconocer y bajar la línea */
	dev->eventos++;
	return IRQ_HANDLED;
}
