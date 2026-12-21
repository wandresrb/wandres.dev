/* include/linux/mm_types.h (muy simplificado) */
struct page {
	unsigned long flags;		/* PG_locked, PG_dirty, zona, nodo NUMA... */
	union {
		struct {		/* page cache y paginas anonimas */
			struct list_head lru;	  /* cola del reclaim o del buddy */
			struct address_space *mapping;
			pgoff_t index;
			unsigned long private;	  /* el buddy guarda aqui el orden */
		};
		struct {		/* cabeza o cola de pagina compuesta */
			unsigned long compound_head;
		};
		/* ... slab, ptdesc, ZONE_DEVICE ... */
	};
	atomic_t _mapcount;		/* cuantas PTE de usuario la mapean */
	atomic_t _refcount;		/* referencias del nucleo; 0 = libre */
} _struct_page_alignment;
