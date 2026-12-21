int procesar_todo(const char *ruta)
{
    int ret;

    FILE *f = fopen(ruta, "rb");
    if (!f)
        return -EIO;                 /* nada adquirido: salida directa */

    char *buf = malloc(BUF_SZ);
    if (!buf) {
        ret = -ENOMEM;
        goto err_cerrar;             /* deshace: fopen */
    }

    int fd = crear_socket();
    if (fd < 0) {
        ret = fd;
        goto err_liberar;            /* deshace: malloc y fopen */
    }

    ret = trabajo_real(f, buf, fd);
    if (ret)
        goto err_socket;             /* deshace: socket, malloc y fopen */

    ret = 0;

err_socket:
    cerrar_socket(fd);
err_liberar:
    free(buf);
err_cerrar:
    fclose(f);
    return ret;
}
