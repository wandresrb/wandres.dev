static void mi_get_stats64(struct net_device *dev, struct rtnl_link_stats64 *s)
{
	struct mi_priv *priv = netdev_priv(dev);
	int cpu;

	for_each_possible_cpu(cpu) {
		struct mi_pcpu_stats *st = per_cpu_ptr(priv->stats, cpu);
		u64 rxp, rxb, txp, txb;
		unsigned int start;

		do {
			start = u64_stats_fetch_begin(&st->syncp);
			rxp = u64_stats_read(&st->rx_packets);
			rxb = u64_stats_read(&st->rx_bytes);
			txp = u64_stats_read(&st->tx_packets);
			txb = u64_stats_read(&st->tx_bytes);
		} while (u64_stats_fetch_retry(&st->syncp, start));

		s->rx_packets += rxp;  s->rx_bytes += rxb;
		s->tx_packets += txp;  s->tx_bytes += txb;
	}
}
