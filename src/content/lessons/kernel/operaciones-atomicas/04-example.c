#include <linux/atomic.h>

static atomic_t contador = ATOMIC_INIT(0);   /* inicializacion estatica */

int v = atomic_read(&contador);   /* lee el valor (un READ_ONCE) */
atomic_set(&contador, 10);        /* escribe el valor (un WRITE_ONCE) */
