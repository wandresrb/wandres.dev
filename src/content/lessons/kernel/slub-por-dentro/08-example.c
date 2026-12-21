/* corazon de slab_alloc_node, muy simplificado */
redo:
	c    = raw_cpu_ptr(s->cpu_slab);
	tid  = READ_ONCE(c->tid);          /* fotografia de la transaccion */
	object = c->freelist;
	slab   = c->slab;

	if (unlikely(!object || !node_match(slab, node))) {
		/* freelist vacia: cae a la ruta lenta */
		object = __slab_alloc(s, gfpflags, node, addr, c);
	} else {
		void *next = get_freepointer_safe(s, object);
		/* publica freelist=next y tid+1 de forma atomica en ESTA CPU */
		if (unlikely(!__update_cpu_freelist_fast(s, object, next, tid)))
			goto redo;                 /* nos interrumpieron: reintenta */
	}
