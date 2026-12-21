#include <linux/gfp.h>
#include <linux/slab.h>

/* Asigna en el nodo del nucleo actual: el patron local por defecto */
struct page *p = alloc_pages_node(numa_node_id(), GFP_KERNEL, 0);

/* Estructura pegada al hardware que la usara: cerca del dispositivo */
struct ctx *c = kmalloc_node(sizeof(*c), GFP_KERNEL, dev_to_node(dev));

/* Una slab-cache sirviendo del nodo pedido */
void *obj = kmem_cache_alloc_node(cache, GFP_KERNEL, cpu_to_node(cpu));
