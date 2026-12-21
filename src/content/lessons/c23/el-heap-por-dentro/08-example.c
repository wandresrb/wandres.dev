#include <stdlib.h>
#include <stddef.h>

void *p = malloc(48);              // alineado a alignof de max_align_t
void *q = aligned_alloc(64, 128);  // el tamano debe ser multiplo de 64
free(p);
free(q);                           // free normal, no hay funcion especial
