/* include/linux/mm_types.h (recortado) */
struct folio {
	unsigned long flags;            /* PG_locked, PG_dirty, PG_uptodate... */
	union {
		struct list_head lru;   /* posicion en las listas de reclaim */
		/* ... */
	};
	struct address_space *mapping;  /* a que cache pertenece */
	pgoff_t index;                  /* offset dentro de la cache, en paginas */
	union {
		void *private;          /* datos privados del sistema de archivos */
		swp_entry_t swap;
	};
	atomic_t _mapcount;
	atomic_t _refcount;             /* cuenta de referencias del folio entero */
	/* ... */
};
