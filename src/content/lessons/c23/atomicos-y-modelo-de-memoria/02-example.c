#include <stdatomic.h>

atomic_int contador = 0;          /* equivale a _Atomic int */
_Atomic(Punto) p;                 /* cualquier tipo puede llevarlo */

contador++;                       /* atomico y secuencialmente consistente */
atomic_fetch_add(&contador, 1);   /* lo mismo, explicito */
int v = atomic_load(&contador);
atomic_store(&contador, 7);
int viejo = atomic_exchange(&contador, 9);
