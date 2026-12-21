#include <string.h>
#include <stdint.h>

/* INDEFINIDO: se lee como uint32_t lo que tiene tipo efectivo float */
uint32_t bits_mal(float f) { return *(uint32_t *)&f; }

/* CORRECTO: memcpy no viola nada y compila a la misma instruccion */
uint32_t bits_bien(float f) {
    uint32_t u;
    memcpy(&u, &f, sizeof u);
    return u;
}
