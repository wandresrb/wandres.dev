#include <stdckdint.h>
#include <stdlib.h>

int *reservar(size_t n) {
    size_t bytes;
    if (ckd_mul(&bytes, n, sizeof(int)))   // rechaza el desbordamiento de tamano
        return nullptr;
    return malloc(bytes);
}

void guardar(char *dst, size_t cap, const char *nombre, int id) {
    snprintf(dst, cap, "%s-%d", nombre, id);   // nunca escribe mas de cap bytes
}
