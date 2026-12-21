#include <stdint.h>

uintptr_t n = (uintptr_t)&x;   // la direccion como entero
int      *q = (int *)n;        // y de vuelta: q vuelve a apuntar a x
