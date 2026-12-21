int suma(int a, int b) {
    if (a + b < a)      /* asume que el desbordamiento con signo no ocurre */
        return -1;      /* a -O2 esta rama puede desaparecer entera */
    return a + b;
}
