#include <stdint.h>
#include <stddef.h>

uint64_t suma_condicional(const int *v, size_t n) {
    uint64_t s = 0;
    for (size_t i = 0; i < n; i++)
        if (v[i] >= 128)     /* rama impredecible si v esta desordenado */
            s += v[i];
    return s;
}
