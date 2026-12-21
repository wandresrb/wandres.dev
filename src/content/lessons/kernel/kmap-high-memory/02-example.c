#include <linux/highmem.h>

char *vaddr = kmap_local_page(page);   /* mapeo temporal local a esta tarea */
memcpy(vaddr, datos, len);             /* usa la pagina como memoria normal */
kunmap_local(vaddr);                   /* obligatorio, en orden LIFO */
