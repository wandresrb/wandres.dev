// El optimizador razona asi: si p fuera nulo, el desreferenciado seria UB.
// El UB no puede ocurrir en un programa valido. Luego p no es nulo.
// Luego la comprobacion posterior sobra. Y la borra.
int leer(int *p) {
    int v = *p;
    if (p == nullptr) return -1;   // eliminada por el optimizador
    return v;
}
