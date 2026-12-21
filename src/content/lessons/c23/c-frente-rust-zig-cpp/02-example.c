/* C: compila sin un solo aviso y el error aparece en tiempo de ejecucion */
char *construir(void)
{
    char buf[64];
    snprintf(buf, sizeof buf, "hola");
    return buf;              /* devuelve un puntero a memoria que ya no existe */
}
