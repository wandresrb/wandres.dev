typedef bool (*Filtro)(int valor, void *ctx);

size_t filtrar(const int *src, size_t n, int *dst, Filtro f, void *ctx) {
    size_t k = 0;
    for (size_t i = 0; i < n; i++)
        if (f(src[i], ctx)) dst[k++] = src[i];
    return k;
}
