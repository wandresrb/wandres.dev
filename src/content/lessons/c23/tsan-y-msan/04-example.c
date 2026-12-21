static int contador;                    /* compartido y sin proteger */

static void *sumar(void *arg) {
    for (int i = 0; i < 100; i++)
        contador++;                     /* una lectura mas una escritura */
    return NULL;
}
