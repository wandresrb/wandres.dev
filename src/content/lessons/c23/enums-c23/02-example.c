/* C17 y anteriores */
enum Color { ROJO, VERDE, AZUL };

/* sizeof(enum Color) puede ser 1 con -fshort-enums (el defecto en ARM EABI)
   y 4 en x86-64 con GCC. El mismo header, dos layouts distintos. */
struct Pixel { enum Color c; unsigned char alfa; };
