enum estado { INICIO, EN_PALABRA, EN_COMENTARIO, FIN };

size_t contar_palabras(const char *s)
{
    enum estado e = INICIO;
    size_t n = 0;

    for (; e != FIN; s++) {
        switch (e) {
        case INICIO:
            if (*s == '\0')      e = FIN;
            else if (*s == '#')  e = EN_COMENTARIO;
            else if (*s != ' ')  { n++; e = EN_PALABRA; }
            break;
        case EN_PALABRA:
            if (*s == '\0')      e = FIN;
            else if (*s == ' ')  e = INICIO;
            break;
        case EN_COMENTARIO:
            if (*s == '\0')      e = FIN;
            else if (*s == '\n') e = INICIO;
            break;
        case FIN:
            break;
        }
    }
    return n;
}
