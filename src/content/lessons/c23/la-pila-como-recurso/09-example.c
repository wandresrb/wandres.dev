void mal(size_t n) {
    char *p = alloca(n);       // n viene de fuera: el usuario mueve tu puntero de pila
    ...
}

void tambien_mal(size_t n) {
    char buf[n];               // array de longitud variable: el mismo problema con sintaxis limpia
    ...
}
