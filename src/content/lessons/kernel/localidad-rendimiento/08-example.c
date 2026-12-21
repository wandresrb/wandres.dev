#include <linux/cache.h>

/* MAL: dos contadores martilleados por nucleos distintos, misma linea */
struct stats_malo {
	atomic_t rx;   /* lo golpea el nucleo A */
	atomic_t tx;   /* lo golpea el nucleo B -> la linea rebota */
};

/* BIEN: cada campo caliente en su propia linea de cache */
struct stats_bueno {
	atomic_t rx ____cacheline_aligned_in_smp;
	atomic_t tx ____cacheline_aligned_in_smp;
};
