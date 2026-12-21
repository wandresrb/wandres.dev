#include <assert.h>

// Contrato: dst no nulo, cap > 0, src una cadena valida.
// Garantiza: dst queda terminada en NUL; devuelve bytes escritos.
// Propiedad: dst pertenece al llamador; esta funcion solo escribe en el.
size_t copiar_seguro(char *dst, size_t cap, const char *src) {
    assert(dst != nullptr && cap > 0 && src != nullptr);   // precondiciones
    size_t n = 0;
    while (n + 1 < cap && src[n] != '\0') {                 // limite explicito
        dst[n] = src[n];
        n++;
    }
    dst[n] = '\0';                                          // postcondicion
    return n;
}
