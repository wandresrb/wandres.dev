typedef struct { unsigned char *base; size_t usado, capacidad; } Arena;

static Nodo *nodo_bin(Arena *ar, Tipo op, Nodo *izq, Nodo *der, uint32_t ln) {
    Nodo *n = arena_alloc(ar, sizeof(Nodo), alignof(Nodo));
    if (n == nullptr) return nullptr;
    *n = (Nodo){ .tipo = N_BIN, .linea = ln,
                 .bin = { .izq = izq, .der = der, .op = op } };
    return n;
}

// Fin de la unidad: un solo entero vuelve a cero y el arbol entero desaparece.
static void descartar_arbol(Arena *ar) { ar->usado = 0; }
