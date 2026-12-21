[[nodiscard("hay que comprobar el fallo de asignación")]]
int reservar_buffer(size_t n, char **out);

void uso(void)
{
    char *b;
    reservar_buffer(4096, &b);      /* aviso: resultado descartado */

    if (reservar_buffer(4096, &b) != 0)
        return;                     /* correcto */
    free(b);
}
