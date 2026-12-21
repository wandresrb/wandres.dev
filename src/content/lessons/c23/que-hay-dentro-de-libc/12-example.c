#include <sys/syscall.h>
#include <unistd.h>

long tid = syscall(SYS_gettid);   // sin envoltorio dedicado en glibc antiguas
