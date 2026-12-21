typedef struct {
    unsigned char *base;
    size_t         usado;
    size_t         capacidad;
} Arena;

static inline size_t alinear_arriba(size_t n, size_t a) {
    return (n + a - 1) & ~(a - 1);          // a debe ser potencia de dos
}

void *arena_alloc(Arena *ar, size_t bytes, size_t alineacion) {
    size_t inicio = alinear_arriba(ar->usado, alineacion);
    if (inicio > ar->capacidad || bytes > ar->capacidad - inicio) return nullptr;
    ar->usado = inicio + bytes;
    return ar->base + inicio;
}

#define ARENA_NEW(ar, T, n) \
    ((T *)arena_alloc((ar), sizeof(T) * (n), alignof(T)))
