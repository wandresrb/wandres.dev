static_assert(sizeof(struct Compacto) == 16, "el layout cambio");
static_assert(offsetof(struct Compacto, d) == 8, "desplazamiento inesperado");
