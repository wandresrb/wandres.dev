// Comportamiento indefinido: viola el aliasing estricto.
float f = 1.0f;
uint32_t mal = *(uint32_t *)&f;

// Correcto y sin coste: el compilador lo reduce a un movimiento de registro.
uint32_t bien;
memcpy(&bien, &f, sizeof bien);

// Correcto en C, aunque no en C++: la union es el objeto real.
union Palabra p = {.real = 1.0f};
uint32_t tambien_bien = p.entera;
