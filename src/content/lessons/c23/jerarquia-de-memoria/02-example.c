#include <stdint.h>
#include <stddef.h>

/* Suma con paso variable sobre un buffer que no cabe en L2. */
uint64_t barrido(const uint32_t *v, size_t n, size_t paso) {
    uint64_t s = 0;
    for (size_t i = 0; i < n; i += paso)
        s += v[i];
    return s;
}
