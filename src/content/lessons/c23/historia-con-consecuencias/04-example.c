struct config { uint32_t timeout_ms; uint16_t reintentos; _Bool verbose; };

/* Inicializadores designados: los campos no citados quedan a cero */
struct config c = { .timeout_ms = 500, .verbose = 1 };

/* Literal compuesto: un objeto anonimo con duracion automatica */
aplicar((struct config){ .timeout_ms = 100, .reintentos = 3 });

for (int i = 0; i < 3; i++)   /* declaracion dentro del for */
    aplicar(c);
