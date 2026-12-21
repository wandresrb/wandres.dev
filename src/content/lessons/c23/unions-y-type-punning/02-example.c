#include <stddef.h>
#include <stdint.h>

union Palabra {
    uint32_t entera;
    float    real;
    uint8_t  bytes[4];
};
// sizeof 4, alignof 4, y los tres offsetof valen 0

static_assert(sizeof(union Palabra) == 4, "layout inesperado");
static_assert(offsetof(union Palabra, bytes) == 0, "no superponen");
