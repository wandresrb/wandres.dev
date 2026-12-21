static int mi_stop(struct net_device *dev)
{
	struct mi_priv *priv = netdev_priv(dev);

	netif_stop_queue(dev);       /* corta la transmision */
	napi_disable(&priv->napi);   /* espera a que termine el poll en curso */
	free_irq(priv->irq, priv);
	mi_hw_down(priv);
	return 0;
}
