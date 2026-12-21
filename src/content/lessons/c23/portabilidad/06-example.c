#include <inttypes.h>
#include <limits.h>
#include <stdint.h>
#include <stdio.h>

static_assert(CHAR_BIT == 8, "esta implementacion asume octetos");

int main(void) {
    uint64_t n = 1;
    printf("%" PRIu64 "\n", n);   // nunca %lu: no es portable
    size_t s = sizeof n;
    printf("%zu\n", s);           // %zu es el especificador correcto
}
