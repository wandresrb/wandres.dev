typedef struct {
    char  *base;
    size_t usado;
    size_t capacidad;
} Arena;

void *arena_alloc(Arena *a, size_t n) {
    if (a->usado + n > a->capacidad) return nullptr;
    void *p = a->base + a->usado;
    a->usado += n;
    return p;                    // asignar es solo avanzar un puntero
}

// uso: procesar una petición y tirar toda su memoria de golpe
Arena a = { malloc(1 << 20), 0, 1 << 20 };  // 1 MB
// … miles de arena_alloc, sin un solo free individual …
free(a.base);                    // se libera TODO de una vez
