typedef struct {
    size_t (*escribir)(void *ctx, const char *datos, size_t n);
    int    (*cerrar)(void *ctx);
} SalidaVT;

typedef struct { const SalidaVT *vt; void *ctx; } Salida;

static inline size_t salida_escribir(Salida s, const char *d, size_t n) {
    return s.vt->escribir(s.ctx, d, n);      // despacho dinamico, escrito a mano
}
