static bool tipo_valido(uint8_t crudo, enum TipoMensaje *fuera) {
    switch ((enum TipoMensaje)crudo) {
    case MSG_HOLA:
    case MSG_DATOS:
    case MSG_ADIOS:
        *fuera = (enum TipoMensaje)crudo;
        return true;
    }
    return false;    /* valor ajeno al conjunto: se rechaza aqui, no mas adentro */
}
