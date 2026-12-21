#include <stdlib.h>

int *v = malloc(100 * sizeof(int));   // espacio para 100 ints
if (v == nullptr) { /* manejar el fallo */ return -1; }

for (int i = 0; i < 100; i++) v[i] = i;

free(v);        // devolver la memoria
v = nullptr;    // evitar un puntero colgante
