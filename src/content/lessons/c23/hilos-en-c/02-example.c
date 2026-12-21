#if defined(__STDC_NO_THREADS__)
#  include <pthread.h>          /* plan B: POSIX */
#else
#  include <threads.h>          /* hilos de la norma */
#endif
