enum Estado : uint8_t { INACTIVO, CONECTANDO, ACTIVO, CERRANDO, CERRADO };

static enum Estado avanzar(enum Estado s, bool ok) {
    switch (s) {                       /* sin 'default': eso es intencional */
    case INACTIVO:   return ok ? CONECTANDO : INACTIVO;
    case CONECTANDO: return ok ? ACTIVO     : CERRADO;
    case ACTIVO:     return ok ? ACTIVO     : CERRANDO;
    case CERRANDO:   return CERRADO;
    case CERRADO:    return CERRADO;
    }
    return CERRADO;                    /* inalcanzable si el valor es valido */
}
