typedef struct Nodo {
    int          dato;
    struct Nodo *siguiente;     // el nombre de la struct hace falta aqui
} Nodo;

Nodo *insertar_frente(Nodo *cabeza, int valor) {
    Nodo *n = malloc(sizeof *n);
    if (!n) return cabeza;
    n->dato = valor;
    n->siguiente = cabeza;      // engancha lo que habia
    return n;                   // la nueva cabeza
}

for (Nodo *p = cabeza; p != nullptr; p = p->siguiente)
    printf("%d ", p->dato);
