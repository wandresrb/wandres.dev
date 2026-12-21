/* mm/slab.h */
struct slab {
	unsigned long __page_flags;
	struct kmem_cache *slab_cache;
	union {
		struct {
			union {
				struct list_head slab_list;  /* lista parcial del nodo */
				struct {                     /* lista parcial por-CPU */
					struct slab *next;
					int          slabs;
				};
			};
			void *freelist;      /* primer objeto libre de ESTA slab */
			union {
				unsigned long counters;
				struct {
					unsigned inuse:16;   /* objetos en uso */
					unsigned objects:15; /* objetos totales */
					unsigned frozen:1;   /* congelada: la posee una CPU */
				};
			};
		};
		struct rcu_head rcu_head;    /* para SLAB_TYPESAFE_BY_RCU */
	};
};
