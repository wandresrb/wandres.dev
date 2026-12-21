/* mm/slub.c y include/linux/slub_def.h, campos esenciales */
struct kmem_cache {
	struct kmem_cache_cpu __percpu *cpu_slab;  /* estado por-CPU */
	slab_flags_t   flags;
	unsigned int   size;          /* tamano del objeto con metadatos */
	unsigned int   object_size;   /* tamano util que pidio el usuario */
	unsigned int   offset;        /* donde vive el freepointer */
	unsigned int   cpu_partial;   /* cuantos objetos cachear por-CPU */
	unsigned long  random;        /* semilla del hardening de freelist */
	struct kmem_cache_node *node[MAX_NUMNODES];
	const char    *name;
	/* ... */
};

struct kmem_cache_cpu {
	void          **freelist;   /* siguiente objeto libre de la slab activa */
	unsigned long   tid;        /* id de transaccion: mata el ABA */
	struct slab    *slab;       /* slab activa de esta CPU */
	struct slab    *partial;    /* slabs parciales cacheadas por esta CPU */
};
