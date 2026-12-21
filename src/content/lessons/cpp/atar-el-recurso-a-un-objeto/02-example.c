int guardar(const char *ruta, const char *datos) {
    FILE *f = fopen(ruta, "w");
    if (!f) return -1;
    char *buf = malloc(4096);
    if (!buf) { fclose(f); return -1; }
    pthread_mutex_lock(&cerrojo);
    if (preparar(buf, datos) < 0) {
        pthread_mutex_unlock(&cerrojo);
        free(buf);
        fclose(f);
        return -1;
    }
    int r = fputs(buf, f);
    pthread_mutex_unlock(&cerrojo);
    free(buf);
    fclose(f);
    return r;
}
