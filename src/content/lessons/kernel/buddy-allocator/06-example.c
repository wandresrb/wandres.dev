/* mm/page_alloc.c — reparto de un bloque de orden high a orden low (simplificado) */
static inline void expand(struct zone *zone, struct page *page,
			  int low, int high, int migratetype)
{
	unsigned long size = 1 << high;

	while (high > low) {
		high--;
		size >>= 1;
		/* la mitad alta vuelve a la lista libre del orden inferior */
		add_to_free_list(&page[size], zone, high, migratetype);
		set_buddy_order(&page[size], high);
	}
}
