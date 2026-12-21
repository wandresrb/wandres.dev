/* kernel/sched/fair.c: el vruntime avanza escalado por el peso */
static inline u64 calc_delta_fair(u64 delta, struct sched_entity *se)
{
	if (unlikely(se->load.weight != NICE_0_LOAD))
		delta = __calc_delta(delta, NICE_0_LOAD, &se->load);
	return delta;   /* delta_virtual = delta_real * 1024 / peso */
}
