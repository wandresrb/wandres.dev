static int mi_open(struct net_device *dev)
{
	struct mi_priv *priv = netdev_priv(dev);
	int ret;

	ret = request_irq(priv->irq, mi_irq, IRQF_SHARED, dev->name, priv);
	if (ret)
		return ret;

	mi_hw_up(priv);              /* enciende el hardware y los anillos DMA */
	napi_enable(&priv->napi);    /* habilita el sondeo de recepcion */
	netif_start_queue(dev);      /* la pila ya puede transmitir por aqui */
	netif_carrier_on(dev);       /* declara enlace fisico presente */
	return 0;
}
