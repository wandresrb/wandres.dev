struct mm_struct {
	struct {
		struct maple_tree mm_mt;       /* arbol de VMAs: antes mm_rb + lista */
		pgd_t *pgd;                    /* raiz de la tabla de paginas */
		atomic_t mm_users;             /* hilos que usan este espacio */
		atomic_t mm_count;             /* referencias al propio mm_struct */
		int map_count;                 /* numero de VMAs */
		struct rw_semaphore mmap_lock; /* protege el arbol de VMAs */
		unsigned long mmap_base;       /* base donde crece mmap */
		unsigned long task_size;       /* limite del espacio de usuario */
		unsigned long start_code, end_code, start_data, end_data;
		unsigned long start_brk, brk;  /* el heap: brk lo mueve sbrk/brk */
		unsigned long start_stack;
		/* ...decenas de campos mas: rss, exe_file, context... */
	} __randomize_layout;
};
