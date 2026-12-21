#include <linux/percpu.h>

/* Estatica: una copia de 'stats' por cada CPU del sistema */
struct net_stats {
	unsigned long paquetes;
	unsigned long bytes;
};
static DEFINE_PER_CPU(struct net_stats, stats);

/* Dinamica: el equivalente en tiempo de ejecucion */
struct net_stats __percpu *pstats = alloc_percpu(struct net_stats);
/* ...usar... */
free_percpu(pstats);
