struct conexion *c = kmem_cache_alloc(conn_cache, GFP_KERNEL);
if (!c)
	return -ENOMEM;

/* ... usar c ... */

kmem_cache_free(conn_cache, c);      /* devuelve a SU caché, no a otra */

/* al descargar el modulo, cuando ya NO queda ningun objeto vivo */
kmem_cache_destroy(conn_cache);
