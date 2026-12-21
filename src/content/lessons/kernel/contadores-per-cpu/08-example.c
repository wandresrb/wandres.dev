#include <linux/u64_stats_sync.h>

struct pcpu_stats {
	u64_stats_t          rx_packets;
	u64_stats_t          rx_bytes;
	struct u64_stats_sync syncp;
};
static DEFINE_PER_CPU(struct pcpu_stats, netstats);

/* Escritor (en su propio nucleo): marca el intervalo */
void contar_rx(unsigned int len)
{
	struct pcpu_stats *s = this_cpu_ptr(&netstats);
	u64_stats_update_begin(&s->syncp);
	u64_stats_inc(&s->rx_packets);
	u64_stats_add(&s->rx_bytes, len);
	u64_stats_update_end(&s->syncp);
}

/* Lector: reintenta si el escritor se cruzo (patron seqlock) */
u64 leer_rx_packets(int cpu)
{
	struct pcpu_stats *s = per_cpu_ptr(&netstats, cpu);
	unsigned int start;
	u64 v;

	do {
		start = u64_stats_fetch_begin(&s->syncp);
		v = u64_stats_read(&s->rx_packets);
	} while (u64_stats_fetch_retry(&s->syncp, start));
	return v;
}
