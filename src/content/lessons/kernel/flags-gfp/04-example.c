static irqreturn_t dev_isr(int irq, void *data)
{
	/* contexto de interrupcion: dormir aqui cuelga la CPU */
	struct evento *ev = kmalloc(sizeof(*ev), GFP_ATOMIC);
	if (!ev)
		return IRQ_NONE;    /* fallar es preferible a dormir en IRQ */
	/* ... */
	return IRQ_HANDLED;
}
