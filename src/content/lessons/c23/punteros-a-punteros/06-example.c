void liberar(void **p) {
    free(*p);
    *p = nullptr;      // el llamador se queda sin puntero colgante
}
