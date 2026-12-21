/* include/linux/mmzone.h (campos esenciales, resumido) */
typedef struct pglist_data {
	struct zone node_zones[MAX_NR_ZONES];      /* DMA32, NORMAL, MOVABLE... */
	struct zonelist node_zonelists[MAX_ZONELISTS]; /* orden de respaldo NUMA */
	int nr_zones;

	unsigned long node_start_pfn;      /* primer PFN que abarca el nodo   */
	unsigned long node_present_pages;  /* paginas fisicas reales          */
	unsigned long node_spanned_pages;  /* rango total, huecos incluidos   */
	int node_id;

	struct task_struct *kswapd;        /* hilo de reclamo propio del nodo */
	wait_queue_head_t kswapd_wait;
	struct lruvec __lruvec;            /* listas LRU por nodo (reclamo)   */
	struct per_cpu_nodestat __percpu *per_cpu_nodestats;
} pg_data_t;
