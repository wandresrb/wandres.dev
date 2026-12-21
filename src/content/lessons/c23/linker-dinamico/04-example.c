// Visible fuera de la biblioteca: toda llamada pasa por la PLT
__attribute__((visibility("default"))) int api_publica(int x);

// Interna: el compilador puede llamarla directamente, sin PLT
__attribute__((visibility("hidden"))) int auxiliar(int x);
