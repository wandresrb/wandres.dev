#include <string.h>

void vulnerable(const char *entrada) {
    char buf[16];
    strcpy(buf, entrada);   // sin limite: copia hasta el NUL de entrada
    /* usar buf... */
}
