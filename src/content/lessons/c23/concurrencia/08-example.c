#include <stdatomic.h>
atomic_int contador = 0;
atomic_fetch_add(&contador, 1);   // incremento atómico, sin mutex
// o simplemente: contador++;  (sobre un atomic_int es atómico)
