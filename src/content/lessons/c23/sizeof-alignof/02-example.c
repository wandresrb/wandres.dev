#include <stdio.h>

int i = 5;
size_t n = sizeof(i++);      /* i sigue valiendo 5: nunca se incremento */
printf("%zu %d\n", n, i);    /* imprime el tamano de int y luego 5      */

int *p = NULL;
sizeof(*p);                  /* correcto: no hay desreferencia real     */
