struct mal_ordenado {
    char   a;      // 1 byte, luego 7 de relleno
    double b;      // 8 bytes, debe caer en multiplo de 8
    char   c;      // 1 byte, luego 7 de relleno final
};                 // sizeof = 24 en x86-64

struct bien_ordenado {
    double b;      // 8
    char   a;      // 1
    char   c;      // 1, luego 6 de relleno final
};                 // sizeof = 16
