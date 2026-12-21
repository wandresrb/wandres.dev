/* mm/kmemleak.c: el metadato por objeto rastreado */
struct kmemleak_object {
	raw_spinlock_t		lock;
	unsigned int		flags;
	struct rb_node		rb_node;     /* indexado por rango de direcciones */
	unsigned long		pointer;
	size_t			size;
	int			count;       /* referencias halladas en el ultimo barrido */
	int			min_count;   /* umbral para considerarlo alcanzable */
	unsigned long		*trace;      /* pila de la asignacion */
};
