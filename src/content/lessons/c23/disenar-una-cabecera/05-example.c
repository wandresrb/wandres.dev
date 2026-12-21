#include "buffer.h"

Buffer b;                    /* ERROR: tipo incompleto, tamano desconocido */
size_t t = sizeof(Buffer);   /* ERROR: no se puede medir lo que no se define */
Buffer *p = buffer_crear(64);
p->usado = 0;                /* ERROR: no hay campos visibles */
