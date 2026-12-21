/* BOMBA: FIFO en bucle cerrado. Sin RT throttling, cuelga el nucleo. */
struct sched_param sp = { .sched_priority = 99 };
sched_setscheduler(0, SCHED_FIFO, &sp);
while (1)
	;   /* no se bloquea, no cede: nada de menor prioridad correra jamas */
