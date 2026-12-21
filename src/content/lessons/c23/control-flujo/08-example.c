// el patrón legítimo de goto: limpieza al salir de una función
int f(void) {
    FILE *a = fopen("x", "r");
    if (!a) return -1;
    char *buf = malloc(1024);
    if (!buf) goto cerrar_a;      // salta a la limpieza
    // … trabajo …
    free(buf);
cerrar_a:
    fclose(a);
    return 0;
}
