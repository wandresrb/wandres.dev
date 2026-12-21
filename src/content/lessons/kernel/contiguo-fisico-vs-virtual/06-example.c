#include <linux/slab.h>

/* intenta kmalloc (rapido, contiguo); si falla, __vmalloc por debajo */
void *buf = kvmalloc(nmemb * size, GFP_KERNEL);
if (!buf)
	return -ENOMEM;
/* ... uso ... */
kvfree(buf);   /* libera tanto si vino de kmalloc como de vmalloc */
