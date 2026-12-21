// 1) claridad: nombres con significado
typedef uint32_t Id;
typedef struct Punto Punto;      // usar 'Punto' en vez de 'struct Punto'

// 2) simplificar tipos complejos (punteros a función)
typedef int (*Operacion)(int, int);
Operacion op = sumar;            // mucho más legible
