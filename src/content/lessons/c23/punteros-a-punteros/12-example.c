void borrar(Nodo **enlace, int valor) {
    while (*enlace) {
        Nodo *actual = *enlace;
        if (actual->dato == valor) {
            *enlace = actual->siguiente;   // sirve para la cabeza y para el resto
            free(actual);
            return;
        }
        enlace = &actual->siguiente;       // el proximo enlace a reescribir
    }
}
