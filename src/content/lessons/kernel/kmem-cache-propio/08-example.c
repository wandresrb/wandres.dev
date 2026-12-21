static void conn_ctor(void *p)
{
	struct conexion *c = p;

	spin_lock_init(&c->lock);      /* invariante: siempre un lock listo */
	INIT_LIST_HEAD(&c->nodo);      /* invariante: siempre una lista vacia */
}

/* crear con el constructor */
conn_cache = kmem_cache_create("conexion", sizeof(struct conexion),
			       0, SLAB_HWCACHE_ALIGN, conn_ctor);
