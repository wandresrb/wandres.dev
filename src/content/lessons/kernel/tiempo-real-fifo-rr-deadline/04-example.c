#include <linux/sched.h>
#include <linux/sched/types.h>     /* struct sched_attr */
#include <sys/syscall.h>
#include <unistd.h>

struct sched_attr attr = {
	.size          = sizeof(attr),
	.sched_policy  = SCHED_DEADLINE,
	.sched_runtime =  2 * 1000 * 1000,   /* 2 ms de computo... */
	.sched_period  = 10 * 1000 * 1000,   /* ...cada 10 ms...    */
	.sched_deadline= 10 * 1000 * 1000,   /* ...entregado en 10 ms */
};

/* runtime <= deadline <= period, todo en nanosegundos */
if (syscall(__NR_sched_setattr, 0, &attr, 0) != 0)
	perror("sched_setattr");             /* EBUSY = admision denegada */
