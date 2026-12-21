/* PATRÓN: la mitad superior hace lo mínimo y difiere el resto */
static irqreturn_t buen_handler(int irq, void *dev_id)
{
	struct mi_nic *nic = dev_id;
	u32 status = readl(nic->regs + REG_INT_STATUS);

	if (!(status & INT_RX))
		return IRQ_NONE;

	/* 1. reconocer y enmascarar en el dispositivo: no vuelvas a interrumpir */
	writel(INT_RX, nic->regs + REG_INT_MASK_SET);
	/* 2. programar la mitad inferior; ella drenará los paquetes con calma */
	napi_schedule(&nic->napi);

	return IRQ_HANDLED;   /* salgo en nanosegundos, no en microsegundos */
}
