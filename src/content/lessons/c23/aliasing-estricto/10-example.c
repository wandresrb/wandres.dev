// CORRECTO en C: type punning por union, legal desde C99
union Puente { float f; uint32_t u; };
uint32_t bits_union(float f) {
    union Puente p = { .f = f };
    return p.u;                    // legal en C, UB en C++
}
