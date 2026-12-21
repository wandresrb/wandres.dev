#include <string.h>

char *saludo(void) {
    char buf[8];                 // 8 bytes en la pila
    strcpy(buf, "hola, mundo");  // 12 bytes copiados: desbordamiento de buffer
    return buf;                  // devolvemos un puntero a memoria local...
}                                // ...que deja de existir aqui: puntero colgante
