enum resultado clasificar(int c)
{
    switch (c) {
    case ' ':
    case '\t':                 /* agrupar etiquetas no es fallthrough */
        return ESPACIO;

    case '\r':
        consumir_cr();
        [[fallthrough]];       /* C23: el salto de aquí es intencional */
    case '\n':
        nueva_linea();
        break;

    default:
        return OTRO;
    }
    return FIN_LINEA;
}
