pg_data_t *pgdat = NODE_DATA(numa_node_id());
struct zone *z;

for (z = pgdat->node_zones; z < pgdat->node_zones + MAX_NR_ZONES; z++) {
	if (!populated_zone(z))
		continue;
	pr_info("nodo %d zona %s: %lu paginas gestionadas\n",
		pgdat->node_id, z->name, zone_managed_pages(z));
}
