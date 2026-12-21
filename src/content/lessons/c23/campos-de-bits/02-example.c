#include <stdbool.h>

struct Estado {
    unsigned nivel     : 3;   // valores 0 a 7
    unsigned prioridad : 4;   // valores 0 a 15
    bool     activo    : 1;   // 0 o 1
    signed   ajuste    : 4;   // valores -8 a 7, complemento a dos
};
