int *mal(void)
{
    int local = 42;
    return &local;   // el marco de pila muere al volver: puntero colgante
}
