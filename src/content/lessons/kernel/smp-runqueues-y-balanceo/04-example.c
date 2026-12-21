/* orden real de mayor a menor prioridad (kernel/sched/) */
/*   stop_sched_class   -> migracion y hotplug, por encima de todo   */
/*   dl_sched_class     -> SCHED_DEADLINE (EDF), nivel 47.3          */
/*   rt_sched_class     -> SCHED_FIFO y SCHED_RR, nivel 47.3         */
/*   fair_sched_class   -> SCHED_NORMAL, hoy EEVDF                   */
/*   idle_sched_class   -> la tarea ociosa, cuando no hay nada mas   */

static struct task_struct *__pick_next_task(struct rq *rq, ...)
{
	const struct sched_class *class;

	for_each_class(class) {                 /* de dl a idle, en orden */
		struct task_struct *p = class->pick_next_task(rq);
		if (p)
			return p;                   /* la primera clase con algo, gana */
	}
	BUG();                                  /* idle siempre devuelve la idle task */
}
