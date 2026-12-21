int *z = calloc(100, sizeof *z);      // como malloc pero pone todo a CERO
int *m = realloc(v, 200 * sizeof *v); // redimensiona un bloque existente
if (m) v = m;                          // realloc puede mover el bloque
