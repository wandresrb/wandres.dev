static irqreturn_t sensor_hard(int irq, void *dev_id)
{
	struct sensor *s = dev_id;
	u32 status = readl(s->regs + REG_STATUS);   /* lectura MMIO rápida */

	if (!(status & INT_LISTO))
		return IRQ_NONE;                    /* no era mío */
	return IRQ_WAKE_THREAD;                      /* despierta al hilo */
}

static irqreturn_t sensor_thread(int irq, void *dev_id)
{
	struct sensor *s = dev_id;
	int val;

	val = i2c_smbus_read_word_data(s->client, REG_MUESTRA); /* DUERME: bus I2C */
	if (val < 0)
		return IRQ_HANDLED;

	mutex_lock(&s->lock);            /* permitido: contexto de proceso */
	s->ultima = val;
	mutex_unlock(&s->lock);

	input_report_abs(s->input, ABS_MISC, val);  /* despierta a la pila de entrada */
	input_sync(s->input);
	return IRQ_HANDLED;
}
