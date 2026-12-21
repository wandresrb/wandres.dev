int x = 10;
const int *lectura = &x;   // vista de solo lectura
int       *escritura = &x; // vista de escritura

*escritura = 20;
// A traves de lectura veremos 20: el objeto cambio legalmente.
