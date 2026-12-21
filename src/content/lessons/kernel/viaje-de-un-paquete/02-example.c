/* Contexto de interrupcion dura: no se procesa el paquete aqui, solo se agenda NAPI */
static irqreturn_t mi_irq(int irq, void *data)
{
	struct mi_priv *priv = data;

	if (napi_schedule_prep(&priv->napi)) {
		mi_disable_rx_irq(priv);        /* deja de interrumpir; ahora sondeamos */
		__napi_schedule(&priv->napi);   /* levanta NET_RX_SOFTIRQ */
	}
	return IRQ_HANDLED;
}
