#include <stdarg.h>

int suma_n(int cuantos, ...) {
    va_list ap;
    va_start(ap, cuantos);            // en C23 basta con va_start(ap)
    int total = 0;
    for (int i = 0; i < cuantos; i++)
        total += va_arg(ap, int);     // el TIPO lo pones tu: nadie lo verifica
    va_end(ap);
    return total;
}
