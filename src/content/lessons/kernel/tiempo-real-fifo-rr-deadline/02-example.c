#include <sched.h>

struct sched_param sp = { .sched_priority = 80 };

/* FIFO: corre hasta bloquearse, ceder (sched_yield) o ser expulsada por
 * otra RT de MAYOR prioridad. Entre iguales, no rota: el primero manda. */
if (sched_setscheduler(0, SCHED_FIFO, &sp) != 0)
	perror("sched_setscheduler");

/* RR: igual que FIFO pero entre tareas de la MISMA prioridad reparte
 * por turnos de sched_rr_timeslice_ms. Evita que dos iguales se congelen. */
sched_setscheduler(0, SCHED_RR, &sp);
