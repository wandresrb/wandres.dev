static void __sched notrace __schedule(int sched_mode)
{
	struct task_struct *prev, *next;
	struct rq_flags rf;
	struct rq *rq;
	int cpu;

	cpu  = smp_processor_id();
	rq   = cpu_rq(cpu);
	prev = rq->curr;

	rq_lock(rq, &rf);
	update_rq_clock(rq);

	/* Si prev se bloquea y no hay senal pendiente, sacarla de la cola */
	if (!(sched_mode & SM_MASK_PREEMPT) && prev_state) {
		if (signal_pending_state(prev_state, prev))
			WRITE_ONCE(prev->__state, TASK_RUNNING);
		else
			deactivate_task(rq, prev, DEQUEUE_SLEEP | DEQUEUE_NOCLOCK);
	}

	next = pick_next_task(rq, prev, &rf);   /* recorre las clases */
	clear_tsk_need_resched(prev);

	if (likely(prev != next)) {
		rq->curr = next;
		/* Aqui ocurre el cambio real; al 'volver' ya somos otra tarea */
		rq = context_switch(rq, prev, next, &rf);
	} else {
		rq_unlock_irq(rq, &rf);             /* nada que cambiar */
	}
}
