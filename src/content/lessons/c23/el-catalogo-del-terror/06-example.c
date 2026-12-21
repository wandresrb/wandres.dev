int v[10];
int *p = v + 10;         /* legal: uno mas alla del ultimo */
int *q = v - 1;          /* INDEFINIDO: formar el puntero ya lo es */
int  z = *p;             /* INDEFINIDO: dereferenciar el uno mas alla */

/* el bucle descendente ingenuo es indefinido en su ultima vuelta */
for (int *r = v + 9; r >= v; r--) { /* r-- produce v-1 al final */ }
