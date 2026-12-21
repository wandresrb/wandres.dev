/* El asignador como parametro: politica de memoria visible en la interfaz */
typedef struct {
    void *(*alloc)(void *ctx, size_t n);
    void  (*free)(void *ctx, void *p);
    void  *ctx;
} asignador;

/* El llamante decide si es el del sistema, uno de arena o uno de pool */
nodo *arbol_insertar(arbol *a, clave k, const asignador *al);
