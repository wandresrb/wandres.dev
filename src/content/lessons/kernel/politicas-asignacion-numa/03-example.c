/* Equivalente con libnuma dentro de un programa */
#include <numa.h>
#include <numaif.h>

struct bitmask *nodos = numa_allocate_nodemask();
numa_bitmask_setall(nodos);                    /* todos los nodos */
set_mempolicy(MPOL_INTERLEAVE, nodos->maskp, nodos->size + 1);
