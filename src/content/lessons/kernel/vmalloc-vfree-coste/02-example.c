#include <linux/vmalloc.h>

void *vmalloc(unsigned long size);              /* virtualmente contiguo, sin poner a cero */
void *vzalloc(unsigned long size);              /* idem, memoria a cero */
void *__vmalloc(unsigned long size, gfp_t gfp); /* control fino del contexto de reserva */
void *vmalloc_node(unsigned long size, int nid);/* fija el nodo NUMA de origen */
void  vfree(const void *addr);                  /* libera; acepta NULL sin quejarse */
