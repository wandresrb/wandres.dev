struct Disperso {   // char, double, char, int
    char   a;       // 0
    double b;       // 8   (relleno en 1 a 7)
    char   c;       // 16
    int    d;       // 20  (relleno en 17 a 19)
};                  // sizeof 24

struct Compacto {
    double b;       // 0
    int    d;       // 8
    char   a;       // 12
    char   c;       // 13
};                  // sizeof 16  (relleno de cola en 14 y 15)
