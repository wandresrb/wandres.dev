/* include/linux/shrinker.h — reclamar objetos de slab, no páginas */
struct shrinker {
	unsigned long (*count_objects)(struct shrinker *,
	                               struct shrink_control *sc);
	unsigned long (*scan_objects)(struct shrinker *,
	                              struct shrink_control *sc);
	long batch;
	int seeks;   /* coste de recrear el objeto; DEFAULT_SEEKS = 2 */
};
/* API moderna: shrinker_alloc() + shrinker_register() */
