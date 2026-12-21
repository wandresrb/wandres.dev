#include <stdlib.h>
#include <string.h>

typedef struct {
    int    *datos;
    size_t  longitud;    // elementos validos
    size_t  capacidad;   // elementos que caben sin reasignar
} Vector;

// Invariante: longitud no supera a capacidad, y si capacidad vale
// cero entonces datos es nullptr.
