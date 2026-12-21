/* Retorno de una IRQ a codigo de kernel preemptible:
 * se planifica aqui, en medio de la tarea interrumpida */
asmlinkage __visible void __sched preempt_schedule_irq(void)
{
	do {
		preempt_disable();
		local_irq_enable();
		__schedule(SM_PREEMPT);
		local_irq_disable();
		sched_preempt_enable_no_resched();
	} while (need_resched());
}
