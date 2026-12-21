#include <stdckdint.h>   // C23: aritmetica con deteccion de desbordamiento
#include <stdlib.h>
#include <string.h>

typedef struct {
    size_t        largo;
    unsigned char datos[];      // miembro flexible: sizeof lo ignora
} Buffer;

Buffer *buffer_crear(size_t n) {
    size_t total;
    if (ckd_add(&total, sizeof(Buffer), n)) return nullptr;  // desbordo
    Buffer *b = malloc(total);
    if (!b) return nullptr;
    b->largo = n;
    memset(b->datos, 0, n);
    return b;
}
