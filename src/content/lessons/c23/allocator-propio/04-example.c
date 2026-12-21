static inline size_t alinear_arriba(size_t n, size_t a) {
    return (n + a - 1) & ~(a - 1);          // a potencia de dos
}

static inline size_t tamano_solicitado(size_t n) {
    size_t t = alinear_arriba(n + sizeof(size_t), ALINEACION);
    return t < MIN_BLOQUE ? MIN_BLOQUE : t;
}
