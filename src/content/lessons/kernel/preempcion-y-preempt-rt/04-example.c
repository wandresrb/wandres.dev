/* Campos empaquetados en preempt_count (un unico word por tarea) */
/* PREEMPT | SOFTIRQ | HARDIRQ | NMI | PREEMPT_NEED_RESCHED (bit alto) */

#define preempt_disable() \
do { \
	preempt_count_inc(); \
	barrier(); \
} while (0)

#define preempt_enable() \
do { \
	barrier(); \
	if (unlikely(preempt_count_dec_and_test())) \
		__preempt_schedule();   /* si llego a 0 y hay need_resched */
} while (0)
