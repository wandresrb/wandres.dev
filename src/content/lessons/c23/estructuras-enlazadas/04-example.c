typedef struct Arbol {
    int           clave;
    struct Arbol *izq, *der;
} Arbol;

// insercion con doble puntero: sin caso especial para la raiz vacia
void insertar(Arbol **enlace, int clave) {
    while (*enlace) {
        Arbol *n = *enlace;
        enlace = (clave < n->clave) ? &n->izq : &n->der;
    }
    Arbol *nuevo = malloc(sizeof *nuevo);
    if (!nuevo) return;
    *nuevo = (Arbol){ .clave = clave };     // izq y der quedan a nullptr
    *enlace = nuevo;
}

void en_orden(const Arbol *a) {
    if (!a) return;
    en_orden(a->izq);
    printf("%d ", a->clave);
    en_orden(a->der);
}
