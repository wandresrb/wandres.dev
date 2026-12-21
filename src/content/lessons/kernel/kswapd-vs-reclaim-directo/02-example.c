/* mm/vmscan.c — el bucle de vida de kswapd, simplificado */
static int kswapd(void *p)
{
	pg_data_t *pgdat = (pg_data_t *)p;

	for ( ; ; ) {
		/* dormir hasta que alguien cruce el watermark low */
		kswapd_try_to_sleep(pgdat, alloc_order, reclaim_order,
				    highest_zoneidx);

		/* recuperar hasta reequilibrar el nodo */
		reclaim_order = balance_pgdat(pgdat, alloc_order,
					      highest_zoneidx);
	}
	return 0;
}
