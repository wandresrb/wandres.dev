#define _GNU_SOURCE
#include <sched.h>

/* clavar el hilo actual a los nucleos 2 y 3 */
cpu_set_t mask;
CPU_ZERO(&mask);
CPU_SET(2, &mask);
CPU_SET(3, &mask);

if (sched_setaffinity(0 /* pid 0 = yo mismo */, sizeof(mask), &mask) != 0)
	perror("sched_setaffinity");
