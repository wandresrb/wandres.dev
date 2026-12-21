#include <linux/local_lock.h>

struct cache_pcpu {
	local_lock_t lock;
	int          objetos[16];
};
static DEFINE_PER_CPU(struct cache_pcpu, cache) = {
	.lock = INIT_LOCAL_LOCK(lock),
};

void usar_cache(void)
{
	struct cache_pcpu *c;

	local_lock(&cache.lock);        /* fija el núcleo actual */
	c = this_cpu_ptr(&cache);
	/* ... varios pasos sobre c, sin miedo a migrar ... */
	local_unlock(&cache.lock);
}
