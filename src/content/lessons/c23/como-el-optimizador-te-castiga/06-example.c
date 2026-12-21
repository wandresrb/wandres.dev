#include <stdckdint.h>
#include <stdlib.h>

void *reservar_bien(size_t n, size_t len) {
    size_t total;
    if (ckd_mul(&total, n, len) || total > LIMITE) return NULL;
    return malloc(total);
}
