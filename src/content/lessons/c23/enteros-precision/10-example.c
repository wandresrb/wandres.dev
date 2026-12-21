#include <stdckdint.h>

int32_t total;
if (ckd_add(&total, a, b))       // devuelve true si hubo desbordamiento
    return -1;                   // ...y deja en total el resultado envuelto
if (ckd_mul(&bytes, n, tam))     // el patrón canónico antes de un malloc
    return -1;
