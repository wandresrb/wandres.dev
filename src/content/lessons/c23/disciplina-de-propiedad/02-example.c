// buffer.h

typedef struct Buffer Buffer;

// Crea un buffer vacio. Devuelve nullptr si falla.
// PROPIEDAD: el llamante recibe la propiedad y debe llamar a
// buffer_destruir exactamente una vez.
Buffer *buffer_crear(size_t capacidad_inicial);

// Libera el buffer y todo lo que contiene. Acepta nullptr sin efecto.
void buffer_destruir(Buffer *b);

// PROPIEDAD: prestamo. La cadena devuelta pertenece al buffer y deja
// de ser valida tras cualquier operacion que lo modifique o destruya.
const char *buffer_texto(const Buffer *b);

// PROPIEDAD: transferencia. El buffer adopta la cadena y la liberara
// en buffer_destruir. Tras la llamada, no uses tu puntero.
bool buffer_adoptar(Buffer *b, char *cadena_del_monton);
