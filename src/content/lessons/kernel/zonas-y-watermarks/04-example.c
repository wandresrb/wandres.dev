/* include/linux/mmzone.h (muy simplificado) */
typedef struct pglist_data {
	struct zone		node_zones[MAX_NR_ZONES];
	struct zonelist		node_zonelists[MAX_ZONELISTS];
	int			nr_zones;
	struct task_struct	*kswapd;	/* un reclamador de fondo por nodo */
} pg_data_t;
