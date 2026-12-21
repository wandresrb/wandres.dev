// conexion.c
struct Conexion {                          // definicion privada
    int    fd;
    char  *host;
    size_t enviados;
};

Conexion *conexion_abrir(const char *host, int puerto) {
    Conexion *c = malloc(sizeof *c);       // sizeof del objeto, no del tipo
    if (!c) return nullptr;                // C23: constante nula tipada
    *c = (Conexion){.fd = -1, .host = nullptr, .enviados = 0};
    return c;
}
