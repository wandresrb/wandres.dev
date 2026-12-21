#include <errno.h>
#include <limits.h>
#include <stdlib.h>

int convertir(const char *texto, long *salida) {
    char *fin;
    errno = 0;                                  // regla 3: obligatorio aqui
    long v = strtol(texto, &fin, 10);
    if (fin == texto) return -1;                // no habia digitos
    if (errno == ERANGE) return -1;             // desbordamiento real
    if (*fin != '\0') return -1;                // basura al final
    *salida = v;
    return 0;
}
