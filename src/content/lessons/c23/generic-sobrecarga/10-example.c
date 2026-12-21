#define ancho(x) _Generic((x),      \
        char:           1,          \
        signed char:    1,          \
        unsigned char:  1,          \
        short:          2,          \
        unsigned short: 2,          \
        int:            4)

char c = 'a';
ancho(c);        /* 1: casa con 'char', nunca con 'signed char' */
ancho(c + 0);    /* 4: la suma promociona a int ANTES de la seleccion */
