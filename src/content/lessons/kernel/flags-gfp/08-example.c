/* pagina puesta a cero, lista para exponer a usuario */
struct page *z = alloc_pages(GFP_KERNEL | __GFP_ZERO, 0);

/* intento oportunista: si no hay bloque grande, seguimos sin ruido */
struct page *big = alloc_pages(GFP_KERNEL | __GFP_NORETRY | __GFP_NOWARN, 4);
if (!big)
	big = plan_b_por_paginas_sueltas();

/* reserva que el codigo no sabe manejar fallando: el asignador insiste */
void *ancla = kmalloc(sizeof(struct raiz), GFP_KERNEL | __GFP_NOFAIL);
