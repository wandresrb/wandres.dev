/* Nucleo historico, exigido desde C89/C99 */
#include <float.h>       /* propiedades del punto flotante */
#include <iso646.h>      /* ortografias alternativas de operadores */
#include <limits.h>      /* limites de los tipos enteros */
#include <stdarg.h>      /* variadicos: intrinsecos, no runtime */
#include <stddef.h>      /* size_t, ptrdiff_t, nullptr_t, offsetof */
#include <stdint.h>      /* enteros de ancho fijo y exacto */

/* Compatibilidad: en C23 su contenido ya son palabras clave */
#include <stdalign.h>
#include <stdbool.h>
#include <stdnoreturn.h>

/* Novedad de C23, tambien autonomas */
#include <stdbit.h>      /* manipulacion de bits: popcount, rotaciones... */
#include <stdckdint.h>   /* aritmetica entera con deteccion de desbordamiento */
