#include <assert.h>
#include <limits.h>

/* dependencias documentadas y verificadas en tiempo de compilacion */
static_assert(CHAR_BIT == 8, "esta base de codigo asume octetos");
static_assert(sizeof(int) == 4, "asume int de 32 bits");
static_assert(-1 >> 1 == -1, "asume desplazamiento aritmetico");
