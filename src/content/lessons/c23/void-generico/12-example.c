void intercambiar(void *a, void *b, size_t tam) {
    unsigned char *x = a, *y = b;
    for (size_t i = 0; i < tam; i++) {
        unsigned char t = x[i]; x[i] = y[i]; y[i] = t;
    }
}
