#include <stdint.h>

alignof(char)       /* 1  */
alignof(int)        /* 4 en la mayoria de ABI de 64 bits */
alignof(double)     /* 8 */
alignof(max_align_t)  /* la alineacion mas restrictiva de un tipo escalar */

/* Sobrealinear a la linea de cache para evitar el falso compartido */
alignas(64) _Atomic long contador_a;
alignas(64) _Atomic long contador_b;

/* Un buffer con alineacion suficiente para cualquier tipo */
alignas(max_align_t) unsigned char arena[4096];
