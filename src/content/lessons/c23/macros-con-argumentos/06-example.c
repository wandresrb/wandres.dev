/* extension de GCC y Clang, no estandar: expresion-sentencia */
#define MAX_SEGURO(a, b)                    \
    ({ typeof(a) _a = (a);                  \
       typeof(b) _b = (b);                  \
       _a > _b ? _a : _b; })

/* portable y preferible cuando los tipos son conocidos */
static inline int max_i(int a, int b) { return a > b ? a : b; }
