/* Camino 1: anidar. Legible con dos recursos, ilegible con cinco. */
void abrir_anidado(void)
{
    FILE *f = fopen("datos", "rb");
    if (f) {
        char *buf = malloc(4096);
        if (buf) {
            int fd = crear_socket();
            if (fd >= 0) {
                /* trabajo real: sepultado a cuatro niveles */
                cerrar_socket(fd);
            }
            free(buf);
        }
        fclose(f);
    }
}
