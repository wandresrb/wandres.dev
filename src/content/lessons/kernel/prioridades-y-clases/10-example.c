static inline struct task_struct *
__pick_next_task(struct rq *rq, struct task_struct *prev, struct rq_flags *rf)
{
	const struct sched_class *class;
	struct task_struct *p;

	/* De la clase mas prioritaria a la menos: la primera con tarea gana.
	 * idle siempre tiene una, asi que el bucle nunca sale por abajo. */
	for_each_class(class) {
		p = class->pick_next_task(rq);
		if (p)
			return p;
	}
	BUG();   /* idle_sched_class jamas devuelve NULL */
}
