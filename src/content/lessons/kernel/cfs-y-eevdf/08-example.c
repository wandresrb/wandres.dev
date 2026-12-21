/* Elegible si su vruntime no adelanta al vruntime medio ponderado del rq */
int entity_eligible(struct cfs_rq *cfs_rq, struct sched_entity *se)
{
	return vruntime_eligible(cfs_rq, se->vruntime);
}
