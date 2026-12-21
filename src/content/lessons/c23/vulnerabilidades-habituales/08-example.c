#include <stdckdint.h>

size_t total;
if (ckd_mul(&total, n, sizeof(int)))     // true si el producto desbordo
    return;                              // rechaza la peticion venenosa
int *buf = malloc(total);
