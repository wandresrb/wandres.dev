/* Lo que el macro TRACE_EVENT genera para cada tracepoint: */
static inline void trace_sched_switch(bool preempt,
		struct task_struct *prev, struct task_struct *next,
		unsigned int prev_state)
{
	if (static_branch_unlikely(&__tracepoint_sched_switch.key))
		__traceiter_sched_switch(NULL, preempt, prev, next, prev_state);
}
