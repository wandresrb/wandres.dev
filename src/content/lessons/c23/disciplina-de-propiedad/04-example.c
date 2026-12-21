struct Buffer {
    char   *datos;
    size_t  longitud;
    size_t  capacidad;
    FILE   *registro;
};

Buffer *buffer_crear(size_t capacidad_inicial) {
    Buffer *b = calloc(1, sizeof *b);        // cero: todo campo queda nulo
    if (!b) return nullptr;

    b->datos = malloc(capacidad_inicial);
    if (!b->datos) goto fallo_datos;

    b->registro = fopen("buffer.log", "w");
    if (!b->registro) goto fallo_registro;

    b->capacidad = capacidad_inicial;
    return b;

fallo_registro:
    free(b->datos);
fallo_datos:
    free(b);
    return nullptr;
}
