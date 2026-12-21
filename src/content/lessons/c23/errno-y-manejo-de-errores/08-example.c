int cargar(const char *ruta, char **fuera) {
    int guardado;
    FILE *f = fopen(ruta, "rb");
    if (!f) return -1;                    // errno viene de fopen

    char *buf = malloc(4096);
    if (!buf) { guardado = errno; goto salir; }

    if (fread(buf, 1, 4096, f) == 0 && ferror(f)) { guardado = EIO; goto liberar; }

    fclose(f);
    *fuera = buf;
    return 0;

liberar:
    free(buf);
salir:
    fclose(f);                            // puede fallar y tocar errno
    errno = guardado;                     // por eso lo restauramos
    return -1;
}
