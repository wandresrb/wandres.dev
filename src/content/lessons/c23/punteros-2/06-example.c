const int *p;        // puntero a const: no puedes cambiar *p, sí p
int *const q = &x;   // puntero const: puedes cambiar *q, no q
const int *const r = &x;  // ambos fijos
