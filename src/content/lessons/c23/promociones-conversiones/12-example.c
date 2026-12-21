size_t n = 0;

for (size_t i = 0; i < n - 1; i++) { }   // n - 1 vale SIZE_MAX: bucle infinito

for (size_t i = n - 1; i >= 0; i--) { }  // i >= 0 es siempre cierto: nunca termina
