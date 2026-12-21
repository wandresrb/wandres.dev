/* mm/vmscan.c */
struct scan_control {
	/* cuántas páginas debe recuperar esta pasada */
	unsigned long nr_to_reclaim;

	/* el cgroup objetivo, o NULL para el reclaim global */
	struct mem_cgroup *target_mem_cgroup;

	/* coste relativo de reclamar anónimas frente a archivo */
	unsigned long anon_cost;
	unsigned long file_cost;

	unsigned int may_writepage:1;   /* ¿escribir páginas sucias? */
	unsigned int may_unmap:1;       /* ¿desmapear páginas de procesos? */
	unsigned int may_swap:1;        /* ¿expulsar anónimas al swap? */
	unsigned int proactive:1;       /* reclaim adelantado, no por presión */

	s8 order;           /* orden de la asignación que lo disparó */
	s8 priority;        /* prioridad de escaneo: DEF_PRIORITY..0 */
	s8 reclaim_idx;     /* zona más alta que podemos reclamar */
	gfp_t gfp_mask;

	unsigned long nr_scanned;    /* páginas miradas */
	unsigned long nr_reclaimed;  /* páginas recuperadas */
};
