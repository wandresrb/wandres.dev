#include <linux/slab.h>

/* 128 KB = 32 paginas de 4 KB => orden 5: un unico bloque de 32 marcos seguidos */
void *p = kmalloc(128 * 1024, GFP_KERNEL);
if (!p)
	return -ENOMEM;   /* falla mucho antes de lo que crees */
