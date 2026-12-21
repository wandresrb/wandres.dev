#include <stdlib.h>

int *p = malloc(sizeof *p);
*p = 42;

free(p);        // la memoria vuelve al asignador
// *p = 7;      // use-after-free: p sigue apuntando ahi, pero ya no es tuyo
p = nullptr;    // el habito que corta el problema de raiz
