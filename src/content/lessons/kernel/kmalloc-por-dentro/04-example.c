/* include/linux/slab.h, esencia del camino comun */
static __always_inline __alloc_size(1)
void *kmalloc_noprof(size_t size, gfp_t flags)
{
	if (__builtin_constant_p(size) && size <= KMALLOC_MAX_CACHE_SIZE) {
		unsigned int index = kmalloc_index(size);

		return kmalloc_trace(
			kmalloc_caches[kmalloc_type(flags, _RET_IP_)][index],
			flags, size);
	}
	return __kmalloc_noprof(size, flags);   /* tamano variable o grande */
}
