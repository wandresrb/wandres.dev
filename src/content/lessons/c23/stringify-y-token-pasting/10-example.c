#define STR_(x)   #x          /* aplica el operador */
#define STR(x)    STR_(x)     /* fuerza la expansion previa */

#define CAT_(a, b)  a ## b
#define CAT(a, b)   CAT_(a, b)

#define VERSION 7

STR(VERSION)        /* -> "7"    ; STR_(VERSION) daria "VERSION" */
CAT(v, VERSION)     /* -> v7     ; CAT_(v, VERSION) daria vVERSION */
CAT(tmp, __LINE__)  /* -> tmp42 si la invocacion esta en la linea 42 */
