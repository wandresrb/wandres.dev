/* el manejador ya no procesa: enmascara y programa el sondeo */
static irqreturn_t rx_irq(int irq, void *data)
{
	struct mi_priv *priv = data;

	mi_deshabilitar_rx_irq(priv);   /* apaga las IRQs de RX en el hardware */
	napi_schedule(&priv->napi);     /* encola este NAPI y lanza el softirq */
	return IRQ_HANDLED;
}

static int mi_abrir(struct net_device *dev)
{
	struct mi_priv *priv = netdev_priv(dev);

	netif_napi_add(dev, &priv->napi, mi_poll);  /* registra el contexto NAPI */
	napi_enable(&priv->napi);
	return request_irq(priv->irq, rx_irq, 0, dev->name, priv);
}
