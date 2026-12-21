struct Buffer {
    size_t largo;
    char   datos[];      // flexible array member (debe ir al final)
};

struct Buffer *b = malloc(sizeof(struct Buffer) + 100);
b->largo = 100;          // 100 bytes de 'datos' contiguos a la cabecera
