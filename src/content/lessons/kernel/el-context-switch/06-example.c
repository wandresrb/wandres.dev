static __always_inline struct rq *
context_switch(struct rq *rq, struct task_struct *prev,
	       struct task_struct *next, struct rq_flags *rf)
{
	prepare_task_switch(rq, prev, next);

	/*
	 * Conmutar el espacio de direcciones. Un hilo de kernel (mm == NULL)
	 * toma prestado el active_mm del anterior: TLB perezoso, sin recargar
	 * las tablas de paginas ni pagar el coste del cambio de CR3.
	 */
	if (!next->mm) {                                  /* -> hilo de kernel */
		enter_lazy_tlb(prev->active_mm, next);
		next->active_mm = prev->active_mm;
		if (prev->mm)
			mmgrab_lazy_tlb(prev->active_mm);
	} else {                                          /* -> tarea de usuario */
		membarrier_switch_mm(rq, prev->active_mm, next->mm);
		switch_mm_irqs_off(prev->active_mm, next->mm, next); /* recarga CR3 */
	}

	/* El intercambio de registros y pila; al retornar ya corre 'next' */
	switch_to(prev, next, prev);
	barrier();

	return finish_task_switch(prev);   /* cierra: libera lock, mmdrop... */
}
