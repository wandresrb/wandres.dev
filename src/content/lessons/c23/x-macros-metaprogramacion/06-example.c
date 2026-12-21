#define CAMPOS_CONFIG                          \
    C(int,          puerto,    "%d")           \
    C(unsigned,     reintentos,"%u")           \
    C(const char *, host,      "%s")

typedef struct {
    #define C(tipo, campo, fmt)  tipo campo;
    CAMPOS_CONFIG
    #undef C
} Config;

typedef struct { const char *nombre, *fmt; size_t desp; } CampoInfo;

static const CampoInfo campos[] = {
    #define C(tipo, campo, fmt)  { #campo, fmt, offsetof(Config, campo) },
    CAMPOS_CONFIG
    #undef C
};

void config_volcar(const Config *c, FILE *f) {
    for (size_t i = 0; i < sizeof campos / sizeof campos[0]; i++)
        fprintf(f, "%s=", campos[i].nombre);   /* + despacho por fmt */
}
