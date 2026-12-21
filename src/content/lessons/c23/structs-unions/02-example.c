struct Punto {
    int x;
    int y;
};

struct Punto a = {10, 20};
struct Punto b = {.y = 5, .x = 3};   // inicializadores designados (por nombre)
struct Punto c = {.x = 1};           // el resto se pone a cero
