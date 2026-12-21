#include <stdlib.h>
#include <string.h>

char *duplicar_recortado(const char *s, size_t n) {
    char *copia = malloc(n + 1);
    if (!copia) return nullptr;

    if (n == 0) return nullptr;   // FUGA: sale sin liberar copia
    memcpy(copia, s, n);
    copia[n] = '\0';
    return copia;
}
