/* buffer.h */
typedef struct Buffer Buffer;                    /* incompleto a proposito */

[[nodiscard]] Buffer *buffer_crear(size_t capacidad);
void                  buffer_destruir(Buffer *b);
[[nodiscard]] bool    buffer_escribir(Buffer *b, const void *datos, size_t n);
size_t                buffer_longitud(const Buffer *b);
