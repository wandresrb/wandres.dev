/* buffer.h — solo el contrato */
#pragma once
#include <stddef.h>                 /* size_t: lo usa la interfaz */

typedef struct Buffer Buffer;       /* tipo incompleto: opaco */

Buffer *buffer_crear(size_t capacidad);
void    buffer_destruir(Buffer *b);
size_t  buffer_escribir(Buffer *b, const void *datos, size_t n);
size_t  buffer_tamano(const Buffer *b);
