/* Copia acotada con deteccion de truncado, todo en C23 estandar */
char *fin = memccpy(dst, src, '\0', cap);
if (fin == nullptr) {
    dst[cap - 1] = '\0';   /* no cupo: truncamos de forma explicita */
    /* ...tratar el truncado... */
}
