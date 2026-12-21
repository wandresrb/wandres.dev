/* kernel/sched/core.c, esquema */
int set_cpus_allowed_ptr(struct task_struct *p, const struct cpumask *new_mask)
{
	/* p->cpus_ptr apunta a la mascara de CPUs permitidas */
	if (cpumask_test_cpu(task_cpu(p), new_mask))
		return 0;                         /* ya esta donde debe */
	/* si no, empujarla a un CPU de new_mask (stop_sched_class migra) */
	return __set_cpus_allowed_ptr(p, new_mask, 0);
}
