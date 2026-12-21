int leer_edad(const char *texto, int *salida) {
    char *fin;
    errno = 0;
    long v = strtol(texto, &fin, 10);
    if (fin == texto || *fin != '\0')   // no era un numero, o sobraba texto
        return -1;
    if (errno == ERANGE || v < 0 || v > 150)   // fuera de rango plausible
        return -1;
    *salida = (int)v;                   // solo aqui el dato es de fiar
    return 0;
}
