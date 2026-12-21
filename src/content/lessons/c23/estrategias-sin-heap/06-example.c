static Nodo   almacen[MAX_NODOS];
static Nodo  *libres;                       // enhebrado una vez en el arranque

Nodo *nodo_tomar(void) {                    // coste constante, fallo explicito
    Nodo *n = libres;
    if (n != nullptr) libres = n->siguiente;
    return n;                               // nulo significa presupuesto agotado
}
