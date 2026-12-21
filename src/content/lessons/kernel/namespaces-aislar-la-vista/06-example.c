#define _GNU_SOURCE
#include <sched.h>
#include <unistd.h>
#include <sys/wait.h>

static char pila[65536];

static int hijo(void *arg)
{
	sethostname("aislado", 7);        /* no afecta al host: uts propio */
	execlp("/bin/sh", "sh", NULL);
	return 1;
}

int main(void)
{
	/* un hijo con PID, red y hostname propios */
	int flags = CLONE_NEWPID | CLONE_NEWNET | CLONE_NEWUTS | SIGCHLD;
	pid_t p = clone(hijo, pila + sizeof(pila), flags, NULL);
	waitpid(p, NULL, 0);
	return 0;
}
