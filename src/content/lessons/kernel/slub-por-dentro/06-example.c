/* mm/slub.c, forma simplificada del hardening */
static inline void *freelist_ptr_decode(const struct kmem_cache *s,
					freeptr_t ptr, unsigned long ptr_addr)
{
#ifdef CONFIG_SLAB_FREELIST_HARDENED
	return (void *)((unsigned long)ptr.v ^ s->random ^
			swab((unsigned long)ptr_addr));
#else
	return (void *)ptr.v;   /* sin hardening: puntero en claro */
#endif
}
