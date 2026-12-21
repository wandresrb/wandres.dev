typedef enum {
    #define X(nombre, cod, msg)  ERR_##nombre = cod,
    LISTA_ERRORES
    #undef X
} Error;

static const char *const mensajes[] = {
    #define X(nombre, cod, msg)  [ERR_##nombre] = msg,
    LISTA_ERRORES
    #undef X
};

const char *error_texto(Error e) {
    switch (e) {
        #define X(nombre, cod, msg)  case ERR_##nombre: return msg;
        LISTA_ERRORES
        #undef X
    }
    return "codigo desconocido";
}

Error error_desde_texto(const char *s) {
    #define X(nombre, cod, msg)  if (strcmp(s, #nombre) == 0) return ERR_##nombre;
    LISTA_ERRORES
    #undef X
    return ERR_MEMORIA;
}
