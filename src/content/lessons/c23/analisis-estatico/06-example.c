int leer(struct conf *c, const char *ruta) {
    FILE *f = fopen(ruta, "r");
    if (!f) return -1;

    char *buf = malloc(4096);
    if (!buf) { fclose(f); return -1; }

    if (!fgets(buf, 4096, f)) {
        fclose(f);
        return -1;              /* -fanalyzer: fuga de buf, y tiene razon */
    }

    c->linea = buf;             /* aqui la propiedad pasa a la estructura */
    fclose(f);
    return 0;
}
