/* mm/page_alloc.c — __alloc_pages_slowpath */
if (alloc_flags & ALLOC_KSWAPD)
	wake_all_kswapds(order, gfp_mask, ac);   /* que el demonio ayude */

/* ...reintentar el camino rápido; si sigue fallando: */

/* el propio hilo recupera memoria de forma SÍNCRONA */
page = __alloc_pages_direct_reclaim(gfp_mask, order, alloc_flags,
				    ac, &did_some_progress);
