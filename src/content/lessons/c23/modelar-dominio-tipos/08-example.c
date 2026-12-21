typedef struct { uint32_t indice; uint32_t generacion; } IdEntidad;

typedef struct {
    Entidad   ranuras[MAX];
    uint32_t  generacion[MAX];   /* se incrementa en cada liberacion */
    bool      viva[MAX];
} Pool;

Entidad *pool_resolver(Pool *p, IdEntidad id) {
    if (id.indice >= MAX) return nullptr;
    if (!p->viva[id.indice]) return nullptr;
    if (p->generacion[id.indice] != id.generacion) return nullptr;  /* handle rancio */
    return &p->ranuras[id.indice];
}
