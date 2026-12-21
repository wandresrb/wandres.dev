/* mm/page_alloc.c — nucleo de __free_one_page (simplificado) */
while (order < MAX_PAGE_ORDER) {
	buddy_pfn = __find_buddy_pfn(pfn, order);
	buddy = page + (buddy_pfn - pfn);

	if (!page_is_buddy(page, buddy, order))
		break;			/* el companero no esta libre: paramos */

	del_page_from_free_list(buddy, zone, order);
	combined_pfn = buddy_pfn & pfn;		/* PFN del bloque fusionado */
	page = page + (combined_pfn - pfn);
	pfn = combined_pfn;
	order++;			/* subimos e intentamos de nuevo */
}
set_buddy_order(page, order);
add_to_free_list(page, zone, order, migratetype);
