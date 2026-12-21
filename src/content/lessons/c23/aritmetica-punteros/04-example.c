#include <stdio.h>
#include <stddef.h>

int main(void)
{
    double datos[8];
    double *inicio = datos;
    double *fin    = datos + 8;      // uno mas alla del final: legal

    ptrdiff_t n = fin - inicio;      // 8, no 64
    printf("%td elementos\n", n);
}
