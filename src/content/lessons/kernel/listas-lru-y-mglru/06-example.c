/* include/linux/mmzone.h — el corazón de MGLRU */
struct lru_gen_folio {
	/* el aging incrementa la generación más joven */
	unsigned long max_seq;
	/* la eviction incrementa las generaciones más viejas */
	unsigned long min_seq[ANON_AND_FILE];
	unsigned long timestamps[MAX_NR_GENS];
	/* listas multi-generacionales por tipo y por zona */
	struct list_head folios[MAX_NR_GENS][ANON_AND_FILE][MAX_NR_ZONES];
	long nr_pages[MAX_NR_GENS][ANON_AND_FILE][MAX_NR_ZONES];
};
/* MIN_NR_GENS = 2, MAX_NR_GENS = 4, MAX_NR_TIERS = 4 */
