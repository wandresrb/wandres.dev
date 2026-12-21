/* kernel/time/timer.c -- lo que cada tick desencadena, mas alla de jiffies */
void update_process_times(int user_tick)
{
	struct task_struct *p = current;

	account_process_tick(p, user_tick);  /* imputa el tick a user o sys */
	run_local_timers();                  /* dispara TIMER_SOFTIRQ si toca */
	rcu_sched_clock_irq(user_tick);      /* avanza los periodos de gracia RCU */
	sched_tick();                        /* reevalua al planificador */
}
