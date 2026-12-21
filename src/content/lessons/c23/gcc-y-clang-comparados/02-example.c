char *leer(int n) {
    char *buf = malloc(n);
    if (n > 1024)
        return nullptr;   /* buf se fuga solo por aqui */
    return buf;
}
