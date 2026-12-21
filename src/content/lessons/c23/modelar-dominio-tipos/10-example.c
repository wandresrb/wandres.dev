/* La aproximacion de C al tipo suma: union etiquetada */
typedef struct {
    enum : uint8_t { R_VALOR, R_ERROR } etiqueta;   /* enum anonimo con tipo fijo */
    union {
        Buffer *valor;    /* legible solo si etiqueta vale R_VALOR */
        int     codigo;   /* legible solo si etiqueta vale R_ERROR */
    };
} Resultado;

static inline Resultado resultado_ok(Buffer *b) {
    return (Resultado){ .etiqueta = R_VALOR, .valor = b };
}
static inline Resultado resultado_error(int c) {
    return (Resultado){ .etiqueta = R_ERROR, .codigo = c };
}
