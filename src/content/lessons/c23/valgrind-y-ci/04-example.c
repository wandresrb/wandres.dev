#include <valgrind/memcheck.h>

VALGRIND_MALLOCLIKE_BLOCK(p, n, 0, 0);   /* esto es un bloque de n bytes */
VALGRIND_MAKE_MEM_UNDEFINED(p, n);       /* con contenido aun sin definir */
VALGRIND_FREELIKE_BLOCK(p, 0);           /* y aqui deja de ser valido */
