/* El nucleo ya resolvio ruta, cabeceras y qdisc; llama a tu driver para poner la trama en el cable */
static netdev_tx_t mi_start_xmit(struct sk_buff *skb, struct net_device *dev)
{
	struct mi_priv *priv = netdev_priv(dev);

	if (mi_ring_full(priv)) {
		netif_stop_queue(dev);          /* sin sitio: para la cola, reintentar luego */
		return NETDEV_TX_BUSY;
	}

	mi_dma_map_and_arm(priv, skb);          /* programa el descriptor DMA de TX */
	netdev_sent_queue(dev, skb->len);       /* alimenta el control de flujo BQL */
	return NETDEV_TX_OK;
}
