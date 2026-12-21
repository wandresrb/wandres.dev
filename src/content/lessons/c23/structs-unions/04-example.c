struct Malo {
    char  a;     // 1 byte
    // 3 bytes de padding aquí
    int   b;     // 4 bytes (debe empezar en múltiplo de 4)
    char  c;     // 1 byte
    // 3 bytes de padding al final
};                // sizeof = 12, ¡no 6!

struct Bueno {
    int   b;     // 4
    char  a;     // 1
    char  c;     // 1
    // 2 de padding
};                // sizeof = 8
