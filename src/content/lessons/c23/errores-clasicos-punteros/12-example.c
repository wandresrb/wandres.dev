int *p = malloc(4 * sizeof *p);
p++;              // el puntero ya no apunta al inicio del bloque
// free(p);       // UB: free exige exactamente la direccion devuelta
