/* mm/page_alloc.c — esqueleto del camino rapido (simplificado) */
for_next_zone_zonelist(zone, z, zonelist, high_zoneidx) {
	unsigned long mark = wmark_pages(zone, alloc_flags & ALLOC_WMARK_MASK);

	if (!zone_watermark_fast(zone, order, mark, high_zoneidx, alloc_flags)) {
		/* por debajo de la marca: probamos la siguiente zona o
		 * caemos al camino lento (kswapd, reclaim, compactacion) */
		continue;
	}
	return rmqueue(zone, order, gfp_mask, alloc_flags);  /* servir del buddy */
}
