void *buscar(const void *clave, const void *base, size_t n, size_t tam,
             int (*cmp)(const void *, const void *)) {
    const unsigned char *p = base;          // unico tipo legal para avanzar
    for (size_t i = 0; i < n; i++) {
        const void *elem = p + i * tam;     // aritmetica en bytes
        if (cmp(clave, elem) == 0) return (void *)elem;
    }
    return nullptr;
}
