int x = 1, y = 2;

const int *pa = &x;
// *pa = 99;        // error: el dato es constante a traves de pa
pa = &y;            // valido: el puntero no lo es

int *const pb = &x;
*pb = 99;           // valido: el dato no es constante
// pb = &y;         // error: el puntero es constante

const int *const pc = &x;
// *pc = 99;        // error
// pc  = &y;        // error
