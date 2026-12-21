#define _GNU_SOURCE
#include <sys/syscall.h>
#include <unistd.h>
#include <errno.h>

long id_hilo(void)
{
    long r = syscall(SYS_gettid);   /* devuelve menos uno y fija errno */
    return r;
}
