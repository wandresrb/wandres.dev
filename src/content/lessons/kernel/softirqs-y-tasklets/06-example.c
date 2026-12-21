/* NAPI: la mitad superior de la NIC solo programa el softirq de recepción */
static irqreturn_t nic_irq(int irq, void *dev_id)
{
	struct mi_nic *nic = dev_id;

	writel(INT_RX, nic->regs + REG_INT_MASK_SET); /* enmascara la fuente */
	napi_schedule(&nic->napi);                    /* eleva NET_RX_SOFTIRQ */
	return IRQ_HANDLED;
}
/* net_rx_action (el manejador de NET_RX) llamará luego a nic->poll para */
/* drenar el anillo en contexto de softirq, sin dormir, cientos de paquetes */
