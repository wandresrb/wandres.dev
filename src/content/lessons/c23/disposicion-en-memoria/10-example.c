#include <stdint.h>

struct __attribute__((packed)) Cabecera {
    uint8_t  tipo;
    uint32_t longitud;
};   // sizeof 5, alignof 1
