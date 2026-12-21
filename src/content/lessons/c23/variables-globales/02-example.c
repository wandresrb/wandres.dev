extern int limite;               /* linkage externo: cualquiera puede tocarlo */

void procesar(int *v, int n) {
    for (int i = 0; i < n; i++)
        if (v[i] > limite)       /* recarga 'limite' en cada vuelta */
            registrar(v[i]);     /* porque registrar() podria cambiarlo */
}
