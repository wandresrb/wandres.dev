/* mitad superior autosuficiente: nada aquí puede bloquear, no hay mitad inferior */
static irqreturn_t boton_handler(int irq, void *dev_id)
{
	struct boton *b = dev_id;
	u32 estado = readl(b->regs + REG_GPIO);    /* lectura MMIO: no duerme */

	writel(estado, b->regs + REG_GPIO_ACK);    /* reconocer la fuente */
	input_report_key(b->input, KEY_POWER, !!(estado & PIN_BOTON));
	input_sync(b->input);                      /* despierta a los lectores sin dormir */
	return IRQ_HANDLED;
}
