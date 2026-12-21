#include <linux/slab.h>

struct conexion {
	spinlock_t        lock;
	struct list_head  nodo;
	u64               id;
	unsigned char     estado;
};

static struct kmem_cache *conn_cache;

static int __init conn_init(void)
{
	conn_cache = kmem_cache_create("conexion",
				       sizeof(struct conexion),
				       0,                    /* alineacion: 0 = la natural */
				       SLAB_HWCACHE_ALIGN,   /* alinea a linea de cache */
				       NULL);                /* sin constructor */
	if (!conn_cache)
		return -ENOMEM;
	return 0;
}
