/* kzalloc = kmalloc + memoria a cero */
static inline __alloc_size(1) void *kzalloc_noprof(size_t size, gfp_t flags)
{
	return kmalloc_noprof(size, flags | __GFP_ZERO);
}

/* kfree encuentra la slab desde la direccion del objeto */
void kfree(const void *objp)
{
	struct slab *slab = virt_to_slab(objp);   /* del puntero a su descriptor */
	/* ... devuelve el objeto a slab->slab_cache ... */
}
