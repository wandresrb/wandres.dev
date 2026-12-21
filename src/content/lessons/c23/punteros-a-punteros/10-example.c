// version ingenua: dos ramas, una para la cabeza y otra para el resto
void borrar_ingenuo(Nodo **cabeza, int valor) {
    Nodo *actual = *cabeza, *previo = nullptr;
    while (actual && actual->dato != valor) { previo = actual; actual = actual->siguiente; }
    if (!actual) return;
    if (previo) previo->siguiente = actual->siguiente;
    else        *cabeza = actual->siguiente;      // el caso especial
    free(actual);
}
