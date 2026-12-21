struct mi_pcpu_stats {
	u64_stats_t		rx_packets, rx_bytes;
	u64_stats_t		tx_packets, tx_bytes;
	struct u64_stats_sync	syncp;      /* protege lecturas de 64 bits en 32 bits */
};

/* En el camino caliente (poll o xmit): sin locks, solo la CPU local toca su contador */
static inline void mi_count_rx(struct mi_pcpu_stats *st, unsigned int bytes)
{
	u64_stats_update_begin(&st->syncp);
	u64_stats_add(&st->rx_packets, 1);
	u64_stats_add(&st->rx_bytes, bytes);
	u64_stats_update_end(&st->syncp);
}
