/* mm/vmscan.c — recuperar hasta el watermark high */
static int balance_pgdat(pg_data_t *pgdat, int order, int highest_zoneidx)
{
	struct scan_control sc = {
		.gfp_mask = GFP_KERNEL, .order = order,
		.may_unmap = 1, .may_swap = 1,
	};
restart:
	sc.priority = DEF_PRIORITY;
	do {
		if (pgdat_balanced(pgdat, sc.order, highest_zoneidx))
			goto out;             /* trabajo hecho, a dormir */

		kswapd_shrink_node(pgdat, &sc);
	} while (--sc.priority >= 0);
out:
	return sc.order;
}
