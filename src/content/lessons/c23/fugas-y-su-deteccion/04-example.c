char *duplicar_recortado(const char *s, size_t n) {
    char *copia = nullptr;
    if (n == 0) goto salir;              // se comprueba ANTES de reservar

    copia = malloc(n + 1);
    if (!copia) goto salir;

    memcpy(copia, s, n);
    copia[n] = '\0';
salir:
    return copia;
}
