#include <string.h>
#include <stddef.h>

/* Incorrecto: el relleno puede diferir */
if (memcmp(&x, &y, sizeof x) == 0) { }

/* Correcto: compara los miembros que definen la identidad */
if (x.b == y.b && x.a == y.a && x.c == y.c) { }

/* La posicion exacta de un miembro, sin adivinar */
size_t off = offsetof(struct compacto, c);
