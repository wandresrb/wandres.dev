bool procesar(const char *entrada, size_t n) {
    char  fijo[256];
    char *buf = fijo;
    if (n > sizeof fijo) {
        buf = malloc(n);
        if (buf == nullptr) return false;   // el fallo SI es detectable
    }
    bool ok = trabajar(buf, entrada, n);
    if (buf != fijo) free(buf);
    return ok;
}
