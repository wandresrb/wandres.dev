/* Al agotar el plazo, se calcula el siguiente: eligible + peticion/peso */
static void update_deadline(struct cfs_rq *cfs_rq, struct sched_entity *se)
{
	if ((s64)(se->vruntime - se->deadline) < 0)
		return;                          /* aun dentro de su plazo */

	se->slice    = sysctl_sched_base_slice;               /* la peticion r_i */
	se->deadline = se->vruntime + calc_delta_fair(se->slice, se);

	if (cfs_rq->nr_running > 1)
		resched_curr(rq_of(cfs_rq));     /* reevaluar quien debe correr */
}
