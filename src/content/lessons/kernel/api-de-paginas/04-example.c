/* Quiero el descriptor: 4 paginas contiguas (2 elevado a 2) */
struct page *pg = alloc_pages(GFP_KERNEL, 2);
if (!pg)
	return -ENOMEM;
void *buf = page_address(pg);       /* direccion virtual del bloque */
/* ... usar buf ... */
__free_pages(pg, 2);

/* Quiero directamente memoria para usar: 4 paginas */
unsigned long addr = __get_free_pages(GFP_KERNEL, 2);
if (!addr)
	return -ENOMEM;
memset((void *)addr, 0, 4 * PAGE_SIZE);
/* ... usar addr ... */
free_pages(addr, 2);
