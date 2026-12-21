static int mi_probe(struct platform_device *pdev)
{
	struct net_device *dev;
	struct mi_priv *priv;
	int ret;

	dev = alloc_etherdev(sizeof(*priv));    /* net_device + hueco para tu priv, contiguos */
	if (!dev)
		return -ENOMEM;

	SET_NETDEV_DEV(dev, &pdev->dev);         /* cuelga la interfaz del device del bus */
	priv = netdev_priv(dev);                 /* tu estado, pegado detras del net_device */
	priv->netdev = dev;

	dev->netdev_ops     = &mi_netdev_ops;    /* el contrato de comportamiento */
	dev->ethtool_ops    = &mi_ethtool_ops;
	dev->watchdog_timeo = 5 * HZ;
	eth_hw_addr_random(dev);                 /* MAC aleatoria valida a falta de una real */

	netif_napi_add(dev, &priv->napi, mi_poll);

	ret = register_netdev(dev);              /* a partir de aqui, ip link la ve */
	if (ret) {
		free_netdev(dev);                /* deshace alloc_etherdev en el error */
		return ret;
	}
	platform_set_drvdata(pdev, dev);
	return 0;
}
