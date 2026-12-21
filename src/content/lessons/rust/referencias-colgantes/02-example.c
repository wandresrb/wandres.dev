// C: esto compila, y es un use-after-free
int* colgante() {
    int local = 42;
    return &local;   // devuelve la dirección de una variable que muere aquí
}
