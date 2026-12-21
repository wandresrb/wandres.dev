int publico = 0;               /* archivo, estatica, linkage EXTERNO */
static int estado = 0;         /* archivo, estatica, linkage INTERNO */

void f(void) {
    static int contador = 0;   /* bloque, estatica, SIN linkage */
    int local = 0;             /* bloque, automatica, SIN linkage */
}
