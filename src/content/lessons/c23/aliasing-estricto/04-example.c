void *bloque = malloc(1024);

int *ai = bloque;
ai[0] = 7;                  // el tipo efectivo de esos bytes pasa a ser int

float *af = bloque;
float x = af[0];            // INDEFINIDO: se lee como float lo escrito como int

af[0] = 1.5f;               // legal: reescribir cambia el tipo efectivo
float y = af[0];            // y ahora leerlo como float es correcto
