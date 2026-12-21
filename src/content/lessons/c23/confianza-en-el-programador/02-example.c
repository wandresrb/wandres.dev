#include <limits.h>

/* Comprobación rota: se apoya en el desbordamiento con signo, que es UB */
int suma_saturada(int a, int b)
{
    int r = a + b;
    if (a > 0 && b > 0 && r < 0)   /* el compilador puede eliminar esta rama */
        return INT_MAX;
    return r;
}
