/* kernel/sched/fair.c, esquema del camino periodico */
void sched_tick(void)               /* en cada tick de este CPU */
{
	/* ...contabilidad de la tarea en curso... */
	trigger_load_balance(rq);   /* si toca, levanta SCHED_SOFTIRQ */
}

/* el softirq acaba en: */
static int load_balance(int this_cpu, struct rq *this_rq,
			struct sched_domain *sd, ...)
{
	struct sched_group *group = find_busiest_group(&env);
	if (!group)
		return 0;                       /* ya esta equilibrado */

	struct rq *busiest = find_busiest_queue(&env, group);
	/* detach_tasks() del busiest -> attach_tasks() aqui */
	/* respetando afinidad, cache-hotness y limites de carga */
}
