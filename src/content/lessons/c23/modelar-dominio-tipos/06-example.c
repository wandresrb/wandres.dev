typedef struct { int32_t v; } Metros;
typedef struct { int32_t v; } Pies;

static inline Metros metros(int32_t x) { return (Metros){ .v = x }; }
static inline Metros metros_sumar(Metros a, Metros b) { return metros(a.v + b.v); }

Metros d = metros(100);
Pies   p = { .v = 30 };
d = p;                    /* ERROR: tipos incompatibles. Justo lo que queriamos */
