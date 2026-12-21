#include <limits.h>

int a(int x)  { return x + 1 > x; }        /* UB si x es INT_MAX: se pliega a 1 */
int b(int x)  { return -x; }               /* UB si x es INT_MIN */
int c(int x)  { return x / -1; }           /* UB si x es INT_MIN */
int d(int x)  { return x % 0; }            /* UB siempre: modulo por cero */
int e(int x)  { return 1 << x; }           /* UB si x es negativo o pasa del ancho */
int f(int x)  { return x << 31; }          /* UB si el bit de signo resulta afectado */
long g(float v) { return (long)v; }        /* UB si v no cabe en long tras truncar */
