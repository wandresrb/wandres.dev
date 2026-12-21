/* pequeno y caliente, sin exigencia fisica -> kmalloc, del cache de slab */
struct nodo *n = kmalloc(sizeof(*n), GFP_KERNEL);

/* grande, esporadico, sin DMA plano -> kvmalloc (intenta kmalloc, cae a vmalloc) */
void *tabla = kvmalloc_array(n_entradas, sizeof(struct entrada), GFP_KERNEL);
