/* modulo.c */
int  contador_publico = 7;      /* global inicializado: enlace externo */
int  acumulado;                 /* global a cero: enlace externo */
static int oculto = 3;          /* enlace interno: solo esta unidad */

static int ayudante(int x)      /* enlace interno */
{
    return x + oculto;
}

int procesar(int x)             /* enlace externo: la API del módulo */
{
    return ayudante(x) + contador_publico;
}
