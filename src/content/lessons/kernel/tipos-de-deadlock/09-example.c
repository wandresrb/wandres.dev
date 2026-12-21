/* contexto de proceso: IRQs habilitadas */
spin_lock(&dev->lock);
/*  <-- aqui llega la IRQ del dispositivo en esta misma CPU --> */
dev->contador++;
spin_unlock(&dev->lock);

/* manejador de IRQ, en la misma CPU: */
static irqreturn_t mi_isr(int irq, void *data)
{
	struct dispositivo *dev = data;
	spin_lock(&dev->lock);        /* espera un lock que su propia CPU retiene */
	dev->eventos++;
	spin_unlock(&dev->lock);
	return IRQ_HANDLED;
}
