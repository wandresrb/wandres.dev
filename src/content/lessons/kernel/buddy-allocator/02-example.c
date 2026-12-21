/* include/linux/mmzone.h */
struct free_area {
	struct list_head	free_list[MIGRATE_TYPES];
	unsigned long		nr_free;
};

struct zone {
	/* ... */
	struct free_area	free_area[NR_PAGE_ORDERS];  /* MAX_PAGE_ORDER + 1 */
	/* ... */
};
