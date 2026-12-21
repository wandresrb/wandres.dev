#include <stddef.h>

/* Version que el compilador no puede vectorizar sin comprobaciones:
   a, b y c podrian solaparse. */
void saxpy_lento(float *c, const float *a, const float *b, float k, size_t n) {
    for (size_t i = 0; i < n; i++)
        c[i] = k * a[i] + b[i];
}

/* Con restrict prometes que los tres rangos son disjuntos.
   El compilador emite un bucle vectorial limpio, sin prologo de guardas. */
void saxpy(float *restrict c, const float *restrict a,
           const float *restrict b, float k, size_t n) {
    for (size_t i = 0; i < n; i++)
        c[i] = k * a[i] + b[i];
}
