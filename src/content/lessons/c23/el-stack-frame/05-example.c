int *mal(void) {
    int x = 42;
    return &x;          // x deja de existir al volver: puntero colgante
}

int *bien(void) {
    static int x = 42;  // duracion estatica: sobrevive a la llamada
    return &x;
}
