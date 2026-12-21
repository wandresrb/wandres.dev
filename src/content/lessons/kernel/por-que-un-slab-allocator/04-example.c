/* se declara la cache una vez, con el tamano del objeto */
struct kmem_cache *cache = kmem_cache_create("mi_objeto",
					     sizeof(struct mi_objeto),
					     0, SLAB_HWCACHE_ALIGN, NULL);

/* a partir de aqui, asignar y liberar es trabajo local en la slab */
struct mi_objeto *o = kmem_cache_alloc(cache, GFP_KERNEL);
kmem_cache_free(cache, o);
